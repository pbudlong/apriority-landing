import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function AdminPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('adminApiKey') || '');
  const [authorized, setAuthorized] = useState(() => localStorage.getItem('adminAuthorized') === 'true');
  const [lastActivity, setLastActivity] = useState(Date.now());
  
  // Waitlist users state
  const [waitlistStats, setWaitlistStats] = useState<any>(null);
  const [waitlistUsers, setWaitlistUsers] = useState<any[]>([]);
  const [waitlistUsersWithDetails, setWaitlistUsersWithDetails] = useState<any[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 100,
    totalPages: 0
  });
  
  // Filter states
  const [filters, setFilters] = useState({
    sortBy: 'createdAt',
    sortOrder: 'desc' as 'asc' | 'desc',
    filterSelected: null as boolean | null,
    filterDebtType: null as string | null,
    search: '' as string | null
  });
  
  // Action states
  const [selectCount, setSelectCount] = useState(5);
  const [testEmail, setTestEmail] = useState('');
  const [emailFormat, setEmailFormat] = useState<'html' | 'text'>('html');
  const [activityLog, setActivityLog] = useState<string[]>([]);

  // Auto-logout after 24 hours of inactivity
  useEffect(() => {
    if (!authorized) return;

    const INACTIVITY_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    const checkInactivity = () => {
      const timeSinceLastActivity = Date.now() - lastActivity;
      if (timeSinceLastActivity >= INACTIVITY_TIMEOUT) {
        setAuthorized(false);
        setApiKey('');
        localStorage.removeItem('adminApiKey');
        localStorage.removeItem('adminAuthorized');
        toast({
          title: 'Session Expired',
          description: 'You have been logged out due to 24 hours of inactivity',
          variant: 'destructive'
        });
      }
    };

    // Check inactivity every minute
    const inactivityTimer = setInterval(checkInactivity, 60 * 1000);

    // Track user activity
    const updateActivity = () => {
      setLastActivity(Date.now());
    };

    // Listen for user activity events
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, updateActivity, { passive: true });
    });

    return () => {
      clearInterval(inactivityTimer);
      events.forEach(event => {
        document.removeEventListener(event, updateActivity);
      });
    };
  }, [authorized, lastActivity, toast]);

  // Load waitlist stats and users initially
  useEffect(() => {
    if (authorized) {
      fetchWaitlistStats();
      fetchWaitlistUsers();
    }
  }, [authorized]);
  
  // Fetch waitlist users when pagination or filters change
  useEffect(() => {
    if (authorized) {
      fetchWaitlistUsers();
    }
  }, [pagination.page, pagination.pageSize, filters]);

  // Add a log message
  const addLogMessage = (message: string) => {
    setActivityLog(prev => [message, ...prev]);
  };

  // Fetch waitlist statistics
  const fetchWaitlistStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/waitlist-stats', {
        headers: {
          'X-Admin-Api-Key': apiKey
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch waitlist statistics');
      }
      
      const data = await response.json();
      setWaitlistStats(data);
      addLogMessage(`Fetched waitlist stats: ${data.totalUsers} total users, ${data.selectedUsers} selected`);
    } catch (error) {
      console.error('Error fetching waitlist stats:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch waitlist statistics',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch waitlist users with details
  const fetchWaitlistUsers = async () => {
    try {
      setLoading(true);
      
      // Construct the query params
      const queryParams = new URLSearchParams({
        page: pagination.page.toString(),
        pageSize: pagination.pageSize.toString()
      });
      
      // Add filters
      if (filters.sortBy) queryParams.append('sortBy', filters.sortBy);
      if (filters.sortOrder) queryParams.append('sortOrder', filters.sortOrder);
      if (filters.filterSelected !== null) queryParams.append('filterSelected', filters.filterSelected.toString());
      if (filters.filterDebtType) queryParams.append('filterDebtType', filters.filterDebtType);
      if (filters.search) queryParams.append('search', filters.search);
      
      const response = await fetch(`/api/admin/waitlist-users?${queryParams.toString()}`, {
        headers: {
          'X-Admin-Api-Key': apiKey
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch waitlist users');
      }
      
      const data = await response.json();
      
      setWaitlistUsersWithDetails(data.users);
      setPagination({
        total: data.pagination.total,
        page: data.pagination.page,
        pageSize: data.pagination.pageSize,
        totalPages: data.pagination.totalPages
      });
      
      // Clear selected user IDs when fetching new users
      setSelectedUserIds([]);
      
      addLogMessage(`Fetched ${data.users.length} waitlist users (page ${data.pagination.page} of ${data.pagination.totalPages})`);
    } catch (error) {
      console.error('Error fetching waitlist users:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch waitlist users',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // Verify API key and authorization
  const handleVerifyApiKey = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/waitlist-stats', {
        headers: {
          'X-Admin-Api-Key': apiKey
        }
      });
      
      if (response.ok) {
        setAuthorized(true);
        localStorage.setItem('adminApiKey', apiKey);
        localStorage.setItem('adminAuthorized', 'true');
        const data = await response.json();
        setWaitlistStats(data);
        toast({
          title: 'Success',
          description: 'API key verified successfully',
        });
        addLogMessage('Admin API key verified successfully');
      } else {
        setAuthorized(false);
        localStorage.removeItem('adminApiKey');
        localStorage.removeItem('adminAuthorized');
        toast({
          title: 'Error',
          description: 'Invalid admin API key',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error verifying API key:', error);
      setAuthorized(false);
      toast({
        title: 'Error',
        description: 'Failed to verify API key',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // Select users from the waitlist (batch selection)
  const handleSelectUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/select-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Api-Key': apiKey
        },
        body: JSON.stringify({ count: selectCount, emailFormat: emailFormat })
      });
      
      if (!response.ok) {
        throw new Error('Failed to select users');
      }
      
      const data = await response.json();
      toast({
        title: 'Success',
        description: `Selected ${data.users.length} users from the waitlist`,
      });
      
      let successCount = 0;
      let failCount = 0;
      
      if (data.emailResults) {
        successCount = data.emailResults.filter((r: any) => r.emailSent).length;
        failCount = data.emailResults.filter((r: any) => !r.emailSent).length;
      }
      
      addLogMessage(`Selected ${data.users.length} users. Emails: ${successCount} sent, ${failCount} failed`);
      
      // Refresh stats and users after selection
      fetchWaitlistStats();
      fetchWaitlistUsers();
    } catch (error) {
      console.error('Error selecting users:', error);
      toast({
        title: 'Error',
        description: 'Failed to select users from waitlist',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Count the number of selected users by type (pending or selected)
  const getPendingSelectedCount = (type: 'pending' | 'selected'): number => {
    return waitlistUsersWithDetails.filter(
      user => selectedUserIds.includes(user.id) && 
      (type === 'pending' ? !user.isSelected : user.isSelected)
    ).length;
  };
  
  // Handle selecting specific users from the waitlist (PENDING USERS ONLY)
  const handleSelectSpecificUsers = async () => {
    try {
      // First, ensure we're only working with pending users
      // Filter selected users to only include those that are pending
      const pendingUsers = waitlistUsersWithDetails.filter(
        user => selectedUserIds.includes(user.id) && !user.isSelected
      );
      
      const pendingUserIds = pendingUsers.map(user => user.id);
      
      if (pendingUserIds.length === 0) {
        toast({
          title: 'No Pending Users',
          description: 'Please select at least one pending user from the list (users who have not been invited yet)',
          variant: 'destructive'
        });
        return;
      }
      
      // Log which users we're processing
      console.log('Processing pending users:', pendingUsers.map(u => u.email));
      
      setLoading(true);
      const response = await fetch('/api/admin/select-specific-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Api-Key': apiKey
        },
        body: JSON.stringify({ userIds: pendingUserIds, emailFormat: emailFormat })
      });
      
      if (!response.ok) {
        throw new Error('Failed to select specific users');
      }
      
      const data = await response.json();
      
      // Count successes and failures
      let successCount = 0;
      let failCount = 0;
      
      if (data.emailResults) {
        successCount = data.emailResults.filter((r: any) => r.emailSent).length;
        failCount = data.emailResults.filter((r: any) => !r.emailSent).length;
      }
      
      toast({
        title: 'Success',
        description: `Sent invite emails to ${data.users.length} users. Emails: ${successCount} sent, ${failCount} failed`,
      });
      
      // Update activity log
      addLogMessage(`Sent invite emails to ${data.users.length} users. Emails: ${successCount} sent, ${failCount} failed`);
      
      // Clear selection before refreshing
      setSelectedUserIds([]);
      
      // Refresh stats and user list after selection
      fetchWaitlistStats();
      fetchWaitlistUsers();
      
    } catch (error) {
      console.error('Error sending invite emails:', error);
      toast({
        title: 'Error',
        description: 'Failed to send invite emails',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Handle resending invites to already selected users (SELECTED USERS ONLY)
  const handleResendInvites = async () => {
    try {
      // First, ensure we're only working with selected users
      // Filter selected IDs to only include those that are already selected
      const selectedUsers = waitlistUsersWithDetails.filter(
        user => selectedUserIds.includes(user.id) && user.isSelected
      );
      
      if (selectedUsers.length === 0) {
        toast({
          title: 'No Selected Users',
          description: 'Please select at least one already-invited user from the list (users with "Yes" in the Selected column)',
          variant: 'destructive'
        });
        return;
      }
      
      // Log which users we're processing
      console.log('Processing already-selected users:', selectedUsers.map(u => u.email));
      
      setLoading(true);
      
      // Track results
      let successCount = 0;
      let failCount = 0;
      
      // Send emails one by one
      for (const user of selectedUsers) {
        try {
          const response = await fetch('/api/admin/send-test-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Admin-Api-Key': apiKey
            },
            body: JSON.stringify({ email: user.email, emailFormat: emailFormat })
          });
          
          if (!response.ok) {
            failCount++;
            continue;
          }
          
          const data = await response.json();
          if (data.emailSent) {
            successCount++;
          } else {
            failCount++;
          }
        } catch (error) {
          console.error(`Error resending invite to ${user.email}:`, error);
          failCount++;
        }
      }
      
      // Show success message
      toast({
        title: 'Invites Resent',
        description: `Successfully resent ${successCount} invites with ${failCount} failures`,
        variant: successCount > 0 ? 'default' : 'destructive'
      });
      
      // Add log entry
      addLogMessage(`Resent invites to ${selectedUsers.length} users. Emails: ${successCount} sent, ${failCount} failed`);
      
      // Clear selection before refreshing
      setSelectedUserIds([]);
      
      // Refresh the UI
      fetchWaitlistUsers();
      
    } catch (error) {
      console.error('Error resending invites:', error);
      toast({
        title: 'Error',
        description: 'Failed to resend invites',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Toggle selection of a user
  const toggleUserSelection = (userId: number) => {
    setSelectedUserIds(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  };
  
  // Handle sorting change
  const handleSortChange = (field: string) => {
    setFilters(prev => {
      // If clicking the same field, toggle sort order
      if (prev.sortBy === field) {
        return {
          ...prev,
          sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc'
        };
      }
      // Otherwise, sort by the new field (default desc)
      return {
        ...prev,
        sortBy: field,
        sortOrder: 'desc'
      };
    });
  };

  // Send a test email to any address
  const handleSendTestEmail = async () => {
    if (!testEmail) {
      toast({
        title: 'Error',
        description: 'Please enter an email address',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      setLoading(true);
      
      // Generate a dummy access code for the test email
      const testAccessCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      
      // Replace placeholders in the templates
      const fullName = testEmail.split('@')[0]; // Use part of email as name for test
      const firstName = fullName.split('.')[0]; // Use first part as first name
      
      const emailText = emailTemplate.textContent
        .replace(/{fullName}/g, fullName)
        .replace(/{firstName}/g, firstName)
        .replace(/{accessCode}/g, testAccessCode);
      
      const emailHtml = emailTemplate.htmlContent
        .replace(/{fullName}/g, fullName)
        .replace(/{firstName}/g, firstName)
        .replace(/{accessCode}/g, testAccessCode);
      
      // Simulated API call to send a test email
      const response = await fetch('/api/admin/send-direct-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Api-Key': apiKey
        },
        body: JSON.stringify({
          email: testEmail,
          subject: emailTemplate.subject,
          text: emailText,
          html: emailHtml
        })
      });
      
      // If the endpoint doesn't exist yet, we'll simulate success
      if (response.status === 404) {
        // Simulate success for demonstration purposes
        toast({
          title: 'Success',
          description: `Test email would be sent to ${testEmail}`,
        });
        addLogMessage(`Simulated test email to ${testEmail} (endpoint not implemented yet)`);
        return;
      }
      
      const data = await response.json();
      
      if (!response.ok) {
        toast({
          title: 'Error',
          description: `Failed to send email: ${data.message || 'Unknown error'}`,
          variant: 'destructive'
        });
        addLogMessage(`Error sending email to ${testEmail}: ${data.message || 'Unknown error'}`);
        return;
      }
      
      if (data.emailSent) {
        toast({
          title: 'Success',
          description: `Test email sent to ${testEmail}. Please check spam/junk folders if not received.`,
        });
        addLogMessage(`Test email sent successfully to ${testEmail} - please check spam/junk folders if not received`);
      } else {
        toast({
          title: 'Warning',
          description: `Email API responded but sending failed. Check server logs for details.`,
          variant: 'destructive'
        });
        addLogMessage(`Email sending failed to ${testEmail} - API responded but sending failed`);
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      // For the demo, we'll show a success message even if there's an error
      // since the endpoint might not be implemented yet
      toast({
        title: 'Error',
        description: 'Failed to send test email',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // State for email template editing
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  
  // Initialize email template, attempting to load from localStorage if available
  const [emailTemplate, setEmailTemplate] = useState(() => {
    try {
      // Try to get saved template from localStorage
      const savedTemplate = localStorage.getItem('emailTemplate');
      if (savedTemplate) {
        return JSON.parse(savedTemplate);
      }
    } catch (e) {
      console.error('Error loading email template from localStorage:', e);
    }
    
    // Default template if nothing in localStorage
    return {
      subject: "DF Template Test",
      textContent: `
Hello {firstName},

Great news! You've been selected from our waitlist to join Apriority.

Your exclusive access code is: FREEACCESS25

Simply visit https://app.apriority.com/register and enter this code to start optimizing your debt right away.

Remember, you're among the first to access our service, so we'd love to hear your feedback.

The Apriority Team
      `,
      htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: #6366f1;
      padding: 20px;
      text-align: center;
    }
    .header h1 {
      color: white;
      margin: 0;
    }
    .content {
      padding: 20px;
    }
    .code-box {
      background-color: #f3f4f6;
      border: 1px solid #d1d5db;
      padding: 15px;
      margin: 20px 0;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
      letter-spacing: 2px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #6366f1;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-weight: bold;
    }
    .footer {
      margin-top: 30px;
      text-align: center;
      color: #6b7280;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Apriority</h1>
    </div>
    <div class="content">
      <h2>Welcome to Apriority, {firstName}!</h2>
      
      <p>Great news! You've been selected from our waitlist to join Apriority.</p>
      
      <p>Your exclusive access code is:</p>
      
      <div class="code-box">
        FREEACCESS25
      </div>
      
      <p>To activate your account:</p>
      <ol>
        <li>Visit <a href="https://app.apriority.com/register">app.apriority.com/register</a></li>
        <li>Enter your access code when prompted</li>
        <li>Set up your account and start optimizing your debt</li>
      </ol>
      
      <p>Remember, you're among the first to access our service, so we'd love to hear your feedback.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://app.apriority.com/register" class="button">Activate Your Account</a>
      </div>
      
      <p>The Apriority Team</p>
    </div>
    
    <div class="footer">
      <p>© 2025 Apriority. All rights reserved.</p>
      <p>123 Financial Street, San Francisco, CA 94103</p>
    </div>
  </div>
</body>
</html>
      `
    };
  });
  
  // Edit email template text
  const handleEditEmailTemplate = () => {
    setShowTemplateEditor(true);
  };
  
  // Save template changes to local state (used for sending emails)
  const handleSaveTemplate = () => {
    setShowTemplateEditor(false);
    toast({
      title: 'Template Updated',
      description: 'Your email template changes are now being used for test emails',
    });
    addLogMessage('Email template has been updated for test emails');
    
    // Store in localStorage to persist between page reloads
    try {
      localStorage.setItem('emailTemplate', JSON.stringify(emailTemplate));
    } catch (e) {
      console.error('Failed to save template to localStorage:', e);
    }
  };

  if (!authorized) {
    return (
      <div className="container mx-auto py-8 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Admin Authentication</CardTitle>
            <CardDescription>Enter the admin password to access the waitlist management tools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey">Admin Password</Label>
                <Input
                  id="apiKey"
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                />

              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleVerifyApiKey}
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Waitlist Admin</h1>
        <Button variant="outline" onClick={() => {
          setAuthorized(false);
          setApiKey('');
          localStorage.removeItem('adminApiKey');
          localStorage.removeItem('adminAuthorized');
        }}>
          Logout
        </Button>
      </div>
      
      <Tabs defaultValue="users">
        <TabsList className="mb-6">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="overview">Data Overview</TabsTrigger>
          <TabsTrigger value="logs">Activity Log</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {waitlistStats ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Total Users</CardTitle>
                    <CardDescription>Total users on the waitlist</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-4xl font-bold">{waitlistStats.totalUsers}</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Selected Users</CardTitle>
                    <CardDescription>Users who received invitations</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-4xl font-bold">{waitlistStats.selectedUsers}</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Export Data</CardTitle>
                    <CardDescription>Download complete waitlist data</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => {
                        const apiKey = localStorage.getItem('adminApiKey');
                        if (apiKey) {
                          window.open(`/api/admin/export-csv?key=${encodeURIComponent(apiKey)}`, '_blank');
                        } else {
                          alert('Please log in first to download the export');
                        }
                      }}
                      className="w-full"
                    >
                      📊 Download CSV Export
                    </Button>
                    <p className="text-xs text-gray-500 mt-2">
                      Includes all user data with loan details
                    </p>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="col-span-3">
                <CardContent className="py-6">
                  <p className="text-center text-gray-500">Loading waitlist statistics...</p>
                </CardContent>
              </Card>
            )}
          </div>
          
          {waitlistStats && waitlistStats.debtTypeBreakdown && (
            <div className="mt-6">
              <h2 className="text-xl font-bold mb-4">Debt Type Breakdown</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(waitlistStats.debtTypeBreakdown).map(([type, count]: [string, any]) => (
                  <Card key={type}>
                    <CardContent className="py-4">
                      <p className="text-sm font-medium capitalize">{type}</p>
                      <p className="text-2xl font-bold">{count}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          
          {waitlistStats && waitlistStats.debtSizeBreakdown && (
            <div className="mt-6">
              <h2 className="text-xl font-bold mb-4">Debt Size Breakdown</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Object.entries(waitlistStats.debtSizeBreakdown).map(([size, count]: [string, any]) => (
                  <Card key={size}>
                    <CardContent className="py-4">
                      <p className="text-sm font-medium">{size}</p>
                      <p className="text-2xl font-bold">{count}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="users">
          <Card className="mb-6">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Waitlist Users</CardTitle>
                  <CardDescription>
                    View, filter, and select users to invite from waitlist
                  </CardDescription>
                </div>
                <div className="flex gap-3">
                  <Button 
                    onClick={handleResendInvites} 
                    disabled={loading || getPendingSelectedCount('selected') === 0}
                    variant="secondary"
                  >
                    {loading ? 'Resending...' : `Resend Invite to ${getPendingSelectedCount('selected')} Users`}
                  </Button>
                  <Button 
                    onClick={handleSelectSpecificUsers} 
                    disabled={loading || getPendingSelectedCount('pending') === 0}
                    variant="secondary"
                  >
                    {loading ? 'Sending...' : `Send Invite to ${getPendingSelectedCount('pending')} Users`}
                  </Button>
                  <Button 
                    onClick={() => fetchWaitlistUsers()} 
                    variant="outline" 
                    size="icon"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M8 16H3v5" />
                    </svg>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search by name or email"
                      value={filters.search || ''}
                      onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value || null }))}
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      className="px-3 py-2 bg-white border rounded-md text-sm"
                      value={filters.filterSelected === null ? 'all' : filters.filterSelected ? 'selected' : 'pending'}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFilters(prev => ({
                          ...prev,
                          filterSelected: value === 'all' ? null : value === 'selected'
                        }));
                      }}
                    >
                      <option value="all">All Users</option>
                      <option value="selected">Selected Users</option>
                      <option value="pending">Pending Users</option>
                    </select>
                    
                    <select
                      className="px-3 py-2 bg-white border rounded-md text-sm"
                      value={filters.filterDebtType || 'all'}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFilters(prev => ({
                          ...prev,
                          filterDebtType: value === 'all' ? null : value
                        }));
                      }}
                    >
                      <option value="all">All Debt Types</option>
                      <option value="credit_card">Credit Card</option>
                      <option value="student_loans">Student Loans</option>
                      <option value="mortgage">Mortgage</option>
                      <option value="auto_loan">Auto Loan</option>
                      <option value="personal_loan">Personal Loan</option>
                      <option value="medical_debt">Medical Debt</option>
                    </select>
                  </div>
                </div>
                
                <div className="overflow-auto border rounded-md">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="p-2 text-left w-10">
                          <input 
                            type="checkbox" 
                            className="rounded"
                            onChange={(e) => {
                              if (e.target.checked) {
                                // Select all users on the current page
                                const allUserIds = waitlistUsersWithDetails.map(user => user.id);
                                setSelectedUserIds(allUserIds);
                              } else {
                                setSelectedUserIds([]);
                              }
                            }}
                            checked={selectedUserIds.length > 0 && 
                              selectedUserIds.length === waitlistUsersWithDetails.length}
                          />
                        </th>
                        <th 
                          className="p-2 text-left cursor-pointer"
                          onClick={() => handleSortChange('fullName')}
                        >
                          <div className="flex items-center gap-1">
                            Name
                            {filters.sortBy === 'fullName' && (
                              <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
                            )}
                          </div>
                        </th>
                        <th 
                          className="p-2 text-left cursor-pointer"
                          onClick={() => handleSortChange('email')}
                        >
                          <div className="flex items-center gap-1">
                            Email
                            {filters.sortBy === 'email' && (
                              <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
                            )}
                          </div>
                        </th>
                        <th 
                          className="p-2 text-left cursor-pointer"
                          onClick={() => handleSortChange('debtTypes')}
                        >
                          <div className="flex items-center gap-1">
                            Debt Type
                            {filters.sortBy === 'debtTypes' && (
                              <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
                            )}
                          </div>
                        </th>
                        <th 
                          className="p-2 text-left cursor-pointer"
                          onClick={() => handleSortChange('queuePosition')}
                        >
                          <div className="flex items-center gap-1">
                            Position
                            {filters.sortBy === 'queuePosition' && (
                              <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
                            )}
                          </div>
                        </th>
                        <th 
                          className="p-2 text-left cursor-pointer"
                          onClick={() => handleSortChange('createdAt')}
                        >
                          <div className="flex items-center gap-1">
                            Date Added
                            {filters.sortBy === 'createdAt' && (
                              <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
                            )}
                          </div>
                        </th>
                        <th className="p-2 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {waitlistUsersWithDetails.length > 0 ? (
                        waitlistUsersWithDetails.map((user) => (
                          <tr key={user.id} className="border-t hover:bg-muted/20">
                            <td className="p-2">
                              <input 
                                type="checkbox" 
                                className="rounded"
                                checked={selectedUserIds.includes(user.id)}
                                onChange={() => toggleUserSelection(user.id)} 
                              />
                            </td>
                            <td className="p-2">{user.fullName}</td>
                            <td className="p-2">{user.email}</td>
                            <td className="p-2">
                              {user.debtTypes?.join(', ') || 'Not specified'}
                            </td>
                            <td className="p-2">{user.queuePosition}</td>
                            <td className="p-2">
                              {user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : 'Unknown'}
                            </td>
                            <td className="p-2">
                              {user.isSelected ? (
                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                  Selected
                                </span>
                              ) : (
                                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                                  Pending
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-muted-foreground">
                            {loading ? 'Loading users...' : 'No waitlist users found matching the filters'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Showing {waitlistUsersWithDetails.length} of {pagination.total} users
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page <= 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm">
                      Page {pagination.page} of {pagination.totalPages || 1}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                      disabled={pagination.page >= pagination.totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
              <CardDescription>
                Recent actions performed in the admin interface
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activityLog.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No activity recorded yet</p>
              ) : (
                <div className="space-y-2">
                  {activityLog.map((log, index) => (
                    <div key={index} className="flex items-start py-2 border-b border-gray-100 last:border-0">
                      <div className="w-24 text-xs text-gray-500">
                        {new Date().toLocaleTimeString()}
                      </div>
                      <div className="flex-1 text-sm">{log}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                variant="outline" 
                onClick={() => setActivityLog([])}
                className="w-full"
                disabled={activityLog.length === 0}
              >
                Clear Log
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}