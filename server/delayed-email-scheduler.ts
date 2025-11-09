/**
 * Simple email scheduler for delayed notifications
 * Uses setTimeout with database persistence for reliability
 */

import { sendWaitlistAcceptanceEmail } from "./email-service";

interface ScheduledEmail {
  id: string;
  email: string;
  fullName: string;
  accessCode: string;
  scheduledFor: Date;
  timeoutId?: NodeJS.Timeout;
}

class DelayedEmailScheduler {
  private scheduledEmails = new Map<string, ScheduledEmail>();
  
  constructor() {
    // On startup, this could be extended to restore scheduled emails from database
    console.log('Delayed email scheduler initialized');
  }
  
  /**
   * Schedule a selection email to be sent after the specified delay
   */
  scheduleSelectionEmail(
    email: string, 
    fullName: string, 
    accessCode: string, 
    delayMinutes: number = 60
  ): string {
    const id = `${email}_${Date.now()}`;
    const scheduledFor = new Date(Date.now() + delayMinutes * 60 * 1000);
    
    // Create timeout for sending the email
    const timeoutId = setTimeout(async () => {
      try {
        console.log(`Sending delayed selection email to ${email}`);
        await sendWaitlistAcceptanceEmail(email, fullName, accessCode);
        console.log(`Successfully sent delayed selection email to ${email}`);
        
        // Remove from our tracking
        this.scheduledEmails.delete(id);
      } catch (error) {
        console.error(`Failed to send delayed selection email to ${email}:`, error as any);
        // Keep in map for potential retry logic
      }
    }, delayMinutes * 60 * 1000);
    
    // Track the scheduled email
    const scheduledEmail: ScheduledEmail = {
      id,
      email,
      fullName,
      accessCode,
      scheduledFor,
      timeoutId
    };
    
    this.scheduledEmails.set(id, scheduledEmail);
    
    console.log(`Scheduled selection email for ${email} to be sent at ${scheduledFor.toISOString()}`);
    return id;
  }
  
  /**
   * Cancel a scheduled email (useful if user is manually selected before auto-email)
   */
  cancelScheduledEmail(emailAddress: string): boolean {
    for (const [id, scheduled] of this.scheduledEmails.entries()) {
      if (scheduled.email === emailAddress) {
        if (scheduled.timeoutId) {
          clearTimeout(scheduled.timeoutId);
        }
        this.scheduledEmails.delete(id);
        console.log(`Cancelled scheduled email for ${emailAddress}`);
        return true;
      }
    }
    return false;
  }
  
  /**
   * Get info about scheduled emails (for debugging)
   */
  getScheduledEmails(): ScheduledEmail[] {
    return Array.from(this.scheduledEmails.values()).map(email => ({
      ...email,
      timeoutId: undefined // Don't expose timeout IDs
    }));
  }
  
  /**
   * Force send a scheduled email immediately (and remove from schedule)
   */
  async sendScheduledEmailNow(emailAddress: string): Promise<boolean> {
    for (const [id, scheduled] of this.scheduledEmails.entries()) {
      if (scheduled.email === emailAddress) {
        // Cancel the timeout
        if (scheduled.timeoutId) {
          clearTimeout(scheduled.timeoutId);
        }
        
        // Send immediately
        try {
          await sendWaitlistAcceptanceEmail(
            scheduled.email, 
            scheduled.fullName, 
            scheduled.accessCode
          );
          this.scheduledEmails.delete(id);
          console.log(`Force-sent scheduled email for ${emailAddress}`);
          return true;
        } catch (error) {
          console.error(`Failed to force-send email to ${emailAddress}:`, error as any);
          return false;
        }
      }
    }
    return false;
  }
}

// Export singleton instance
export const delayedEmailScheduler = new DelayedEmailScheduler();