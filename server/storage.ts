import { waitlistUsers, type WaitlistUser, type InsertWaitlistUser, users, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, max, desc, asc, and, or, sql } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

// Enhanced waitlist user type with additional calculated fields
export interface WaitlistUserWithDetails extends WaitlistUser {
  // Status information
  isSelected: boolean;
  
  // Position information
  initialQueuePosition: number;
  currentQueuePosition: number;
  
  // Added date (for sorting)
  createdAt: Date;
}

// Sorting and filtering options
export interface WaitlistUserQueryOptions {
  page?: number;
  pageSize?: number;
  sortBy?: keyof WaitlistUserWithDetails;
  sortOrder?: 'asc' | 'desc';
  filterSelected?: boolean | null; // true = only selected, false = only unselected, null = all
  filterDebtType?: string | null;
  search?: string | null; // search by name or email
}

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Waitlist methods
  getWaitlistUser(id: number): Promise<WaitlistUser | undefined>;
  getWaitlistUserByEmail(email: string): Promise<WaitlistUser | undefined>;
  createWaitlistUser(user: InsertWaitlistUser & { queuePosition: number }): Promise<WaitlistUser>;
  getAllWaitlistUsers(): Promise<WaitlistUser[]>;
  selectWaitlistUsers(count: number): Promise<WaitlistUser[]>;
  getCurrentQueuePosition(): Promise<number>;
  
  // New enhanced waitlist methods
  getAllWaitlistUsersWithDetails(options?: WaitlistUserQueryOptions): 
    Promise<{ users: WaitlistUserWithDetails[], total: number }>;
  selectSpecificWaitlistUsers(userIds: number[]): Promise<WaitlistUser[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  
  async getWaitlistUser(id: number): Promise<WaitlistUser | undefined> {
    const [user] = await db.select().from(waitlistUsers).where(eq(waitlistUsers.id, id));
    return user;
  }
  
  async getWaitlistUserByEmail(email: string): Promise<WaitlistUser | undefined> {
    const [user] = await db.select().from(waitlistUsers).where(eq(waitlistUsers.email, email));
    return user;
  }
  
  async createWaitlistUser(insertUser: InsertWaitlistUser & { queuePosition: number }): Promise<WaitlistUser> {
    const [user] = await db.insert(waitlistUsers).values({
      ...insertUser,
      joinedAt: new Date().toISOString(),
      isSelected: false,
      accessCode: null,
      selectedAt: null
    }).returning();
    return user;
  }
  
  async getAllWaitlistUsers(): Promise<WaitlistUser[]> {
    return await db.select().from(waitlistUsers);
  }
  
  async selectWaitlistUsers(count: number): Promise<WaitlistUser[]> {
    // Get users that are not selected, ordered by queue position
    const unselectedUsers = await db
      .select()
      .from(waitlistUsers)
      .where(eq(waitlistUsers.isSelected, false))
      .orderBy(waitlistUsers.queuePosition)
      .limit(count);
    
    // Generate access codes and update the selected users
    for (const user of unselectedUsers) {
      await db
        .update(waitlistUsers)
        .set({
          isSelected: true,
          accessCode: this.generateAccessCode(),
          selectedAt: new Date().toISOString()
        })
        .where(eq(waitlistUsers.id, user.id));
    }
    
    return unselectedUsers;
  }
  
  async getCurrentQueuePosition(): Promise<number> {
    const result = await db
      .select({ maxPos: max(waitlistUsers.queuePosition) })
      .from(waitlistUsers);
    
    const maxPosition = result[0]?.maxPos;
    
    // For the first user or empty table, start from 101
    if (!maxPosition) {
      return 101;
    }
    
    // For existing users
    // If the position is already over 100, just increment by 1
    if (maxPosition >= 100) {
      return maxPosition + 1;
    }
    
    // If the current max position is less than 100, add 100 to it
    return maxPosition + 100;
  }
  
  async getAllWaitlistUsersWithDetails(options?: WaitlistUserQueryOptions): Promise<{ users: WaitlistUserWithDetails[], total: number }> {
    console.log("=== STORAGE: getAllWaitlistUsersWithDetails called ===");
    console.log("Options received:", options);
    
    // Default options
    const {
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      filterSelected = null,
      filterDebtType = null,
      search = null
    } = options || {};
    
    console.log("Processed options:", { page, pageSize, sortBy, sortOrder, filterSelected, filterDebtType, search });
    
    try {
      // Build the query for counting total records
      let countQuery = db.select({ count: sql<number>`COUNT(*)` }).from(waitlistUsers);
      
      // Build the main query
      let query = db.select().from(waitlistUsers);
      
      console.log("Base queries built successfully");
    
    // Apply filters to both queries
    if (filterSelected === true) {
      query = query.where(sql`access_code IS NOT NULL`);
      countQuery = countQuery.where(sql`access_code IS NOT NULL`);
    } else if (filterSelected === false) {
      query = query.where(sql`access_code IS NULL`);
      countQuery = countQuery.where(sql`access_code IS NULL`);
    }
    
    if (filterDebtType) {
      // For array columns, use the SQL LIKE operator to check if the value is in the array
      query = query.where(sql`${waitlistUsers.debtTypes}::text LIKE '%${filterDebtType}%'`);
      countQuery = countQuery.where(sql`${waitlistUsers.debtTypes}::text LIKE '%${filterDebtType}%'`);
    }
    
    if (search) {
      const searchCondition = or(
        sql`LOWER(full_name) LIKE LOWER(${'%' + search + '%'})`,
        sql`LOWER(email) LIKE LOWER(${'%' + search + '%'})`
      );
      query = query.where(searchCondition);
      countQuery = countQuery.where(searchCondition);
    }
    
      // Count total matching records
      console.log("Executing count query...");
      const countResult = await countQuery;
      const total = countResult[0].count || 0;
      console.log("Count result:", { total, countResult: countResult[0] });
      
      // Apply sorting
      let sortColumn;
      
      switch (sortBy) {
        case 'fullName':
          sortColumn = waitlistUsers.fullName;
          break;
        case 'email':
          sortColumn = waitlistUsers.email;
          break;
        case 'debtTypes':
          sortColumn = waitlistUsers.debtTypes;
          break;
        case 'totalDebt':
          sortColumn = waitlistUsers.totalDebt;
          break;
        case 'queuePosition':
          sortColumn = waitlistUsers.queuePosition;
          break;
        case 'createdAt':
        default:
          sortColumn = waitlistUsers.joinedAt;
          break;
      }
      
      console.log("Sort column selected:", sortBy, "->", sortColumn);
      
      if (sortOrder === 'asc') {
        query = query.orderBy(asc(sortColumn));
      } else {
        query = query.orderBy(desc(sortColumn));
      }
      
      // Apply pagination
      const offset = (page - 1) * pageSize;
      query = query.limit(pageSize).offset(offset);
      console.log("Pagination applied:", { offset, pageSize });
      
      // Execute query
      console.log("Executing main query...");
      const dbUsers = await query;
      console.log("Main query result:", { userCount: dbUsers.length, firstUser: dbUsers[0]?.email });
      
      // Transform to WaitlistUserWithDetails
      const users: WaitlistUserWithDetails[] = dbUsers.map(user => ({
        ...user,
        isSelected: !!user.accessCode,
        initialQueuePosition: user.queuePosition, // Initial = current until we implement history
        currentQueuePosition: user.queuePosition,
        createdAt: user.joinedAt ? new Date(user.joinedAt) : new Date() // Use joinedAt as createdAt
      }));
      
      console.log("Transformed users:", { userCount: users.length, total });
      
      return { users, total };
    } catch (error) {
      console.error("=== ERROR IN STORAGE getAllWaitlistUsersWithDetails ===");
      console.error("Error type:", typeof error);
      console.error("Error message:", error instanceof Error ? error.message : error);
      console.error("Error stack:", error instanceof Error ? error.stack : 'No stack trace');
      console.error("Options that caused error:", options);
      throw error;
    }
  }
  
  async selectSpecificWaitlistUsers(userIds: number[]): Promise<WaitlistUser[]> {
    if (!userIds.length) return [];
    
    const selectedUsers: WaitlistUser[] = [];
    
    // Process each user
    for (const userId of userIds) {
      // Get the user
      const user = await this.getWaitlistUser(userId);
      
      // Skip if user not found or already has an access code
      if (!user || user.accessCode) {
        continue;
      }
      
      // Generate access code
      const accessCode = this.generateAccessCode();
      
      // Update user with access code
      await db.update(waitlistUsers)
        .set({ 
          accessCode,
          isSelected: true,
          selectedAt: new Date().toISOString()
        })
        .where(eq(waitlistUsers.id, userId));
      
      // Get the updated user
      const updatedUser = await this.getWaitlistUser(userId);
      if (updatedUser) {
        selectedUsers.push(updatedUser);
      }
    }
    
    return selectedUsers;
  }
  
  private generateAccessCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}

export const storage = new DatabaseStorage();
