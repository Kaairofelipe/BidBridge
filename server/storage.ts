import {
  users,
  projects,
  bids,
  messages,
  portfolioItems,
  reviews,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type Bid,
  type InsertBid,
  type Message,
  type InsertMessage,
  type PortfolioItem,
  type InsertPortfolioItem,
  type Review,
  type InsertReview,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, gte, lte, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Project operations
  createProject(project: InsertProject, ownerId: string): Promise<Project>;
  getProjects(filters?: {
    category?: string;
    budgetMin?: number;
    budgetMax?: number;
    location?: string;
    status?: string;
  }): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  getUserProjects(userId: string): Promise<Project[]>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  
  // Bid operations
  createBid(bid: InsertBid, contractorId: string): Promise<Bid>;
  getProjectBids(projectId: string): Promise<Bid[]>;
  getUserBids(contractorId: string): Promise<Bid[]>;
  updateBidStatus(bidId: string, status: 'pending' | 'accepted' | 'rejected'): Promise<Bid>;
  
  // Message operations
  createMessage(message: InsertMessage, senderId: string): Promise<Message>;
  getConversation(userId1: string, userId2: string, projectId?: string): Promise<Message[]>;
  getUserMessages(userId: string): Promise<Message[]>;
  markMessageAsRead(messageId: string): Promise<void>;
  
  // Portfolio operations
  createPortfolioItem(item: InsertPortfolioItem, contractorId: string): Promise<PortfolioItem>;
  getContractorPortfolio(contractorId: string): Promise<PortfolioItem[]>;
  
  // Review operations
  createReview(review: InsertReview, reviewerId: string): Promise<Review>;
  getContractorReviews(contractorId: string): Promise<Review[]>;
  
  // Contractor operations
  getContractors(filters?: {
    specialties?: string[];
    location?: string;
    minRating?: number;
  }): Promise<User[]>;
  
  // Dashboard operations
  getOwnerDashboard(ownerId: string): Promise<{
    projects: Project[];
    totalBids: number;
    activeProjects: number;
  }>;
  getContractorDashboard(contractorId: string): Promise<{
    bids: Bid[];
    activeBids: number;
    wonProjects: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async createProject(project: InsertProject, ownerId: string): Promise<Project> {
    const [newProject] = await db
      .insert(projects)
      .values({ ...project, ownerId })
      .returning();
    return newProject;
  }

  async getProjects(filters?: {
    category?: string;
    budgetMin?: number;
    budgetMax?: number;
    location?: string;
    status?: string;
  }): Promise<Project[]> {
    let query = db.select().from(projects);
    
    const conditions = [];
    if (filters?.category) {
      conditions.push(eq(projects.category, filters.category));
    }
    if (filters?.budgetMin) {
      conditions.push(gte(projects.budgetMin, filters.budgetMin));
    }
    if (filters?.budgetMax) {
      conditions.push(lte(projects.budgetMax, filters.budgetMax));
    }
    if (filters?.location) {
      conditions.push(like(projects.location, `%${filters.location}%`));
    }
    if (filters?.status) {
      conditions.push(eq(projects.status, filters.status as any));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(projects.createdAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getUserProjects(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, userId))
      .orderBy(desc(projects.createdAt));
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project> {
    const [updatedProject] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updatedProject;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Bid operations
  async createBid(bid: InsertBid, contractorId: string): Promise<Bid> {
    const [newBid] = await db
      .insert(bids)
      .values({ ...bid, contractorId })
      .returning();
    return newBid;
  }

  async getProjectBids(projectId: string): Promise<Bid[]> {
    return await db
      .select()
      .from(bids)
      .where(eq(bids.projectId, projectId))
      .orderBy(asc(bids.amount));
  }

  async getUserBids(contractorId: string): Promise<Bid[]> {
    return await db
      .select()
      .from(bids)
      .where(eq(bids.contractorId, contractorId))
      .orderBy(desc(bids.createdAt));
  }

  async updateBidStatus(bidId: string, status: 'pending' | 'accepted' | 'rejected'): Promise<Bid> {
    const [updatedBid] = await db
      .update(bids)
      .set({ status, updatedAt: new Date() })
      .where(eq(bids.id, bidId))
      .returning();
    return updatedBid;
  }

  // Message operations
  async createMessage(message: InsertMessage, senderId: string): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values({ ...message, senderId })
      .returning();
    return newMessage;
  }

  async getConversation(userId1: string, userId2: string, projectId?: string): Promise<Message[]> {
    let query = db
      .select()
      .from(messages)
      .where(
        and(
          eq(messages.senderId, userId1),
          eq(messages.receiverId, userId2)
        )
      );

    if (projectId) {
      query = query.where(eq(messages.projectId, projectId));
    }

    return await query.orderBy(asc(messages.createdAt));
  }

  async getUserMessages(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.receiverId, userId))
      .orderBy(desc(messages.createdAt));
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    await db
      .update(messages)
      .set({ status: 'read' })
      .where(eq(messages.id, messageId));
  }

  // Portfolio operations
  async createPortfolioItem(item: InsertPortfolioItem, contractorId: string): Promise<PortfolioItem> {
    const [newItem] = await db
      .insert(portfolioItems)
      .values({ ...item, contractorId })
      .returning();
    return newItem;
  }

  async getContractorPortfolio(contractorId: string): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .where(eq(portfolioItems.contractorId, contractorId))
      .orderBy(desc(portfolioItems.completedAt));
  }

  // Review operations
  async createReview(review: InsertReview, reviewerId: string): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values({ ...review, reviewerId })
      .returning();
    return newReview;
  }

  async getContractorReviews(contractorId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.contractorId, contractorId))
      .orderBy(desc(reviews.createdAt));
  }

  // Contractor operations
  async getContractors(filters?: {
    specialties?: string[];
    location?: string;
    minRating?: number;
  }): Promise<User[]> {
    let query = db.select().from(users).where(eq(users.role, 'contractor'));

    const conditions = [eq(users.role, 'contractor')];
    
    if (filters?.location) {
      conditions.push(like(users.location, `%${filters.location}%`));
    }
    if (filters?.minRating) {
      conditions.push(gte(users.rating, filters.minRating * 10)); // rating stored as integer
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(users.rating));
  }

  // Dashboard operations
  async getOwnerDashboard(ownerId: string): Promise<{
    projects: Project[];
    totalBids: number;
    activeProjects: number;
  }> {
    const userProjects = await this.getUserProjects(ownerId);
    
    let totalBids = 0;
    for (const project of userProjects) {
      const projectBids = await this.getProjectBids(project.id);
      totalBids += projectBids.length;
    }

    const activeProjects = userProjects.filter(p => 
      ['posted', 'bidding', 'awarded', 'in_progress'].includes(p.status || '')
    ).length;

    return {
      projects: userProjects,
      totalBids,
      activeProjects,
    };
  }

  async getContractorDashboard(contractorId: string): Promise<{
    bids: Bid[];
    activeBids: number;
    wonProjects: number;
  }> {
    const userBids = await this.getUserBids(contractorId);
    const activeBids = userBids.filter(b => b.status === 'pending').length;
    const wonProjects = userBids.filter(b => b.status === 'accepted').length;

    return {
      bids: userBids,
      activeBids,
      wonProjects,
    };
  }
}

export const storage = new DatabaseStorage();
