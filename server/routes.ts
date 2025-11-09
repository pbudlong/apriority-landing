import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWaitlistUserSchema } from "@shared/schema";
import { getRandomInt } from "@/lib/utils";
import { validateRequest } from "zod-express-middleware";
import { sendWaitlistAcceptanceEmail, sendTestWaitlistEmail, sendSimpleTextWaitlistEmail, sendEmail as sendDirectEmail, sendWaitlistConfirmationEmail, sendAdminWaitlistNotification } from "./email-service";
// import { simulateWaitlistAcceptanceEmail } from "./email-simulator";
import { adminAuthMiddleware } from "./admin-auth";
import { delayedEmailScheduler } from "./delayed-email-scheduler";
import { MailService } from '@sendgrid/mail';

export async function registerRoutes(app: Express): Promise<Server> {
  // Add API routes for waitlist
  app.post(
    "/api/waitlist",
    validateRequest({
      body: insertWaitlistUserSchema
    }),
    async (req: Request, res: Response) => {
      try {
        console.log("Waitlist submission received:", { 
          fullName: req.body.fullName, 
          email: req.body.email,
          timestamp: new Date().toISOString()
        });
        const { fullName, email, debtTypes, totalDebt } = req.body;
        
        // Check if email already exists
        const existingUser = await storage.getWaitlistUserByEmail(email);
        if (existingUser) {
          // Send confirmation email for resubmission (no admin notification for resubmissions)
          try {
            await sendWaitlistConfirmationEmail(email, fullName, existingUser.queuePosition, true);
          } catch (emailError) {
            console.log("Email notification failed for existing user:", emailError);
          }
          
          return res.status(200).json({ 
            message: "Email already registered on the waitlist", 
            queuePosition: existingUser.queuePosition,
            isExisting: true
          });
        }
        
        // Get current queue position
        const queuePosition = await storage.getCurrentQueuePosition();
        
        // Log the queue position for debugging
        console.log(`Assigning queue position: ${queuePosition}`);
        
        // Create new waitlist user
        console.log("Creating new waitlist user with queue position:", queuePosition);
        const newUser = await storage.createWaitlistUser({ 
          fullName, 
          email, 
          debtTypes, 
          totalDebt, 
          queuePosition 
        });
        console.log("Successfully created user:", { id: newUser.id, email: newUser.email, position: newUser.queuePosition });
        
        // AUTO-APPROVAL: Immediately approve user and schedule delayed notification
        console.log("Auto-approving new user:", email);
        try {
          // 1. Immediately select the user (mark as approved)
          const selectedUsers = await storage.selectSpecificWaitlistUsers([newUser.id]);
          const selectedUser = selectedUsers[0];
          
          if (selectedUser && selectedUser.accessCode) {
            // 2. Send immediate confirmation email (they're on the waitlist)
            await sendWaitlistConfirmationEmail(email, fullName, newUser.queuePosition, false);
            
            // 3. Schedule the selection/approval email for 1 hour later
            delayedEmailScheduler.scheduleSelectionEmail(
              email, 
              fullName, 
              selectedUser.accessCode, 
              60 // 60 minutes delay
            );
            
            // 4. Send admin notification about the new auto-approved user
            await sendAdminWaitlistNotification(email, fullName, newUser.queuePosition, debtTypes, totalDebt, false, true); // false = not existing, true = auto-approved
            
            console.log(`User ${email} auto-approved. Selection email scheduled for 1 hour.`);
          } else {
            throw new Error("Failed to auto-approve user - no access code generated");
          }
        } catch (emailError: any) {
          console.log("Auto-approval process failed for new user:", emailError);
          // Fallback: send regular confirmation email
          try {
            await sendWaitlistConfirmationEmail(email, fullName, newUser.queuePosition, false);
            await sendAdminWaitlistNotification(email, fullName, newUser.queuePosition, debtTypes, totalDebt, false, false); // false = not existing, false = not auto-approved
          } catch (fallbackError: any) {
            console.log("Fallback email notification also failed:", fallbackError);
          }
        }
        
        // Return success with queue position
        return res.status(201).json({ 
          message: "Successfully joined waitlist", 
          queuePosition: newUser.queuePosition 
        });
      } catch (error: any) {
        console.error("Error creating waitlist user:", error);
        console.error("Error details:", {
          message: error.message,
          stack: error.stack,
          timestamp: new Date().toISOString()
        });
        return res.status(500).json({ message: "Server error" });
      }
    }
  );
  
  // Route to select users from the waitlist and send them email invitations
  app.post("/api/admin/select-users", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const { count = 5, emailFormat = 'html' } = req.body;
      const selectedUsers = await storage.selectWaitlistUsers(count);
      
      // Track which users we've successfully sent emails to
      const emailResults = [];
      
      // Send email to each selected user
      for (const user of selectedUsers) {
        // Get the updated user with the access code
        const updatedUser = await storage.getWaitlistUser(user.id);
        
        if (updatedUser && updatedUser.accessCode) {
          // Send the email
          const emailSent = await sendWaitlistAcceptanceEmail(
            updatedUser.email,
            updatedUser.fullName,
            updatedUser.accessCode
          );
          
          emailResults.push({
            userId: updatedUser.id,
            email: updatedUser.email,
            emailSent
          });
        }
      }
      
      return res.status(200).json({ 
        message: `Selected ${selectedUsers.length} users`,
        users: selectedUsers,
        emailResults 
      });
    } catch (error) {
      console.error("Error selecting waitlist users:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // Route to manually send a test email to a specific waitlist user
  app.post("/api/admin/send-test-email", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const { email, emailFormat = 'html' } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      // Find the user by email
      const user = await storage.getWaitlistUserByEmail(email);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Generate a test access code if none exists
      const accessCode = user.accessCode || Math.random().toString(36).substring(2, 10);
      
      // Send the email using the specified format
      const emailSent = emailFormat === 'text' 
        ? await sendSimpleTextWaitlistEmail(user.email, user.fullName)
        : await sendWaitlistAcceptanceEmail(user.email, user.fullName, accessCode);
      
      return res.status(200).json({ 
        message: emailSent ? "Test email sent successfully" : "Failed to send test email",
        emailSent,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          queuePosition: user.queuePosition
        }
      });
    } catch (error) {
      console.error("Error sending test email:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // Route to view scheduled emails
  app.get("/api/admin/scheduled-emails", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const scheduledEmails = delayedEmailScheduler.getScheduledEmails();
      return res.status(200).json({
        message: "Scheduled emails retrieved successfully",
        scheduledEmails
      });
    } catch (error: any) {
      console.error("Error getting scheduled emails:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // Route to cancel a scheduled email
  app.post("/api/admin/cancel-scheduled-email", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email address is required" });
      }
      
      const cancelled = delayedEmailScheduler.cancelScheduledEmail(email);
      return res.status(200).json({
        message: cancelled ? "Scheduled email cancelled" : "No scheduled email found for this address",
        cancelled
      });
    } catch (error: any) {
      console.error("Error cancelling scheduled email:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // Route to send scheduled email immediately
  app.post("/api/admin/send-scheduled-email-now", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email address is required" });
      }
      
      const sent = await delayedEmailScheduler.sendScheduledEmailNow(email);
      return res.status(200).json({
        message: sent ? "Scheduled email sent immediately" : "Failed to send or no scheduled email found",
        sent
      });
    } catch (error: any) {
      console.error("Error sending scheduled email immediately:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // Route to view email logs (disabled - using SendGrid for real emails)
  app.get("/api/admin/email-logs", adminAuthMiddleware, async (req: Request, res: Response) => {
    return res.status(404).json({ 
      message: "Email logs are not available when using SendGrid for real email delivery",
      info: "Check your SendGrid dashboard for email activity and analytics"
    });
  });
  
  // Route to view a specific email log (disabled - using SendGrid for real emails)
  app.get("/api/admin/email-logs/:filename", adminAuthMiddleware, async (req: Request, res: Response) => {
    return res.status(404).json({ 
      message: "Email logs are not available when using SendGrid for real email delivery",
      info: "Check your SendGrid dashboard for email activity and analytics"
    });
  });
  
  // Route to export waitlist data as CSV
  app.get("/api/admin/export-csv", async (req: Request, res: Response) => {
    // Handle authentication from query parameter for file downloads
    const apiKey = req.query.key || req.headers.authorization?.split(' ')[1];
    
    // Support multiple valid keys like in admin auth middleware
    const alphaTestingKey = 'BorrowerFirst';
    const devKey = 'dev-admin-key';
    const envKey = process.env.ADMIN_API_KEY;
    
    const isValidKey = apiKey === alphaTestingKey || 
                      (process.env.NODE_ENV === 'development' && apiKey === devKey) ||
                      (envKey && apiKey === envKey);
    
    if (!apiKey || !isValidKey) {
      return res.status(401).json({ message: "Unauthorized: Invalid or missing API key" });
    }
    try {
      const allUsers = await storage.getAllWaitlistUsers();
      
      // CSV header
      const csvHeader = "ID,Full Name,Email,Debt Types,Total Debt,Queue Position,Joined Date,Is Selected,Access Code,Selected Date\n";
      
      // Convert users to CSV rows
      const csvRows = allUsers.map(user => {
        const debtTypesFormatted = user.debtTypes && user.debtTypes.length > 0 
          ? user.debtTypes.map(type => {
              // Convert database format to readable format
              switch(type) {
                case 'mortgage': return 'Mortgage';
                case 'studentLoan': return 'Student Loan';
                case 'autoLoan': return 'Auto Loan';
                case 'personalLoan': return 'Personal Loan';
                case 'medicalDebt': return 'Medical Debt';
                case 'creditCards': return 'Credit Cards';
                default: return type;
              }
            }).join(', ')
          : 'Not specified';
        
        // Escape commas and quotes in fields
        const escapeCsv = (field: string) => {
          if (!field) return '';
          if (field.includes(',') || field.includes('"') || field.includes('\n')) {
            return `"${field.replace(/"/g, '""')}"`;
          }
          return field;
        };
        
        return [
          user.id,
          escapeCsv(user.fullName || ''),
          escapeCsv(user.email || ''),
          escapeCsv(debtTypesFormatted),
          escapeCsv(user.totalDebt || ''),
          user.queuePosition,
          user.joinedAt || '',
          user.isSelected ? 'TRUE' : 'FALSE',
          escapeCsv(user.accessCode || ''),
          user.selectedAt || ''
        ].join(',');
      });
      
      const csvContent = csvHeader + csvRows.join('\n');
      
      // Set headers for file download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="apriority_waitlist_export_${new Date().toISOString().split('T')[0]}.csv"`);
      
      return res.status(200).send(csvContent);
    } catch (error) {
      console.error("Error exporting CSV:", error);
      return res.status(500).json({ message: "Failed to export CSV" });
    }
  });

  // Route to get current waitlist stats (for analytics dashboard)
  app.get("/api/admin/waitlist-stats", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const allUsers = await storage.getAllWaitlistUsers();
      const totalUsers = allUsers.length;
      const selectedUsers = allUsers.filter(user => user.isSelected).length;
      
      const debtTypeBreakdown = allUsers.reduce((acc, user) => {
        if (user.debtTypes) {
          for (const debtType of user.debtTypes) {
            acc[debtType] = (acc[debtType] || 0) + 1;
          }
        }
        return acc;
      }, {} as Record<string, number>);
      
      const debtSizeBreakdown = allUsers.reduce((acc, user) => {
        if (user.totalDebt) {
          acc[user.totalDebt] = (acc[user.totalDebt] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);
      
      return res.status(200).json({
        totalUsers,
        selectedUsers,
        debtTypeBreakdown,
        debtSizeBreakdown
      });
    } catch (error) {
      console.error("Error getting waitlist stats:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // Route to get all waitlist users with detailed information and filtering
  app.get("/api/admin/waitlist-users", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      console.log("=== ADMIN WAITLIST USERS REQUEST ===");
      console.log("Query params:", req.query);
      
      // Extract query parameters for filtering and pagination
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const pageSize = req.query.pageSize ? parseInt(req.query.pageSize as string) : 10;
      const sortBy = req.query.sortBy as string || 'createdAt';
      const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';
      
      console.log("Parsed params:", { page, pageSize, sortBy, sortOrder });
      
      // Extract filter parameters
      const filterSelected = req.query.filterSelected 
        ? req.query.filterSelected === 'true' 
          ? true 
          : req.query.filterSelected === 'false' 
            ? false 
            : null
        : null;
      
      const filterDebtType = req.query.filterDebtType as string || null;
      const search = req.query.search as string || null;
      
      console.log("Filter params:", { filterSelected, filterDebtType, search });
      
      // Get users with pagination and filtering
      console.log("Calling storage.getAllWaitlistUsersWithDetails...");
      const result = await storage.getAllWaitlistUsersWithDetails({
        page,
        pageSize,
        sortBy: sortBy as any,
        sortOrder,
        filterSelected,
        filterDebtType,
        search
      });
      
      console.log("Storage result:", { 
        userCount: result.users.length, 
        total: result.total,
        firstUser: result.users[0] ? result.users[0].email : 'none'
      });
      
      return res.status(200).json({
        users: result.users,
        pagination: {
          total: result.total,
          page,
          pageSize,
          totalPages: Math.ceil(result.total / pageSize)
        },
        filters: {
          sortBy,
          sortOrder,
          filterSelected,
          filterDebtType,
          search
        }
      });
    } catch (error) {
      console.error("=== ERROR IN WAITLIST USERS ENDPOINT ===");
      console.error("Error type:", typeof error);
      console.error("Error message:", error instanceof Error ? error.message : error);
      console.error("Error stack:", error instanceof Error ? error.stack : 'No stack trace');
      console.error("Full error object:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // Route to select specific users from the waitlist by ID
  app.post("/api/admin/select-specific-users", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const { userIds, emailFormat = 'html' } = req.body;
      
      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({ message: "User IDs array is required" });
      }
      
      // Select the specific users
      const selectedUsers = await storage.selectSpecificWaitlistUsers(userIds);
      
      // Track which users we've successfully sent emails to
      const emailResults = [];
      
      // Send email to each selected user
      for (const user of selectedUsers) {
        // Get the updated user with the access code
        const updatedUser = await storage.getWaitlistUser(user.id);
        
        if (updatedUser && updatedUser.accessCode) {
          // Send the email
          const emailSent = await sendWaitlistAcceptanceEmail(
            updatedUser.email,
            updatedUser.fullName,
            updatedUser.accessCode
          );
          
          emailResults.push({
            userId: updatedUser.id,
            email: updatedUser.email,
            emailSent
          });
        }
      }
      
      return res.status(200).json({ 
        message: `Selected ${selectedUsers.length} users`,
        users: selectedUsers,
        emailResults 
      });
    } catch (error) {
      console.error("Error selecting specific waitlist users:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // Route to send a direct email to any address (not just waitlist users)
  app.post("/api/admin/send-direct-email", adminAuthMiddleware, async (req: Request, res: Response) => {
    try {
      const { email, subject, text, html, useCustomTemplate = true } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      // We ignore the client-provided subject/content and use our hardcoded template
      // This ensures consistency with the send/resend functionality
      
      // Log all email details for debugging (excluding content for privacy)
      console.log("Attempting to send test email:", {
        to: email,
        fromEmail: process.env.FROM_EMAIL,
        apiKeyConfigured: !!process.env.SENDGRID_API_KEY
      });
      
      // Use our specialized test email function with simplified template
      // for maximum compatibility across email clients
      const emailSent = await sendTestWaitlistEmail(email);
      
      console.log("Email send result:", emailSent);
      
      return res.status(200).json({
        message: emailSent ? "Test email sent successfully" : "Failed to send test email",
        emailSent
      });
    } catch (error) {
      console.error("Error sending direct email:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
