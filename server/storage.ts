import {
  users,
  cruiseLines,
  ships,
  destinations,
  cruiseItineraries,
  cruiseSailings,
  cabinCategories,
  sailingCabinPrices,
  bookings,
  itineraryPorts,
  type User,
  type UpsertUser,
  type CruiseLine,
  type Ship,
  type Destination,
  type CruiseItinerary,
  type CruiseSailing,
  type CabinCategory,
  type SailingCabinPrice,
  type Booking,
  type InsertCruiseLine,
  type InsertShip,
  type InsertDestination,
  type InsertCruiseItinerary,
  type InsertCruiseSailing,
  type InsertBooking,
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, and, or, gte, lte, desc, asc, like, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  isUserAdmin(userId: string): Promise<boolean>;
  
  // Cruise search and display
  searchCruises(params: SearchCruisesParams): Promise<CruiseSearchResult[]>;
  getFeaturedCruises(): Promise<CruiseSearchResult[]>;
  getCruiseDetails(sailingId: string): Promise<CruiseDetailsResult | undefined>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getUserBookings(userId: string): Promise<BookingResult[]>;
  
  // Data management
  getCruiseLines(): Promise<CruiseLine[]>;
  getDestinations(): Promise<Destination[]>;
  getRegions(): Promise<string[]>;
  
  // Admin operations
  createCruiseLine(data: InsertCruiseLine): Promise<CruiseLine>;
  updateCruiseLine(id: string, data: Partial<InsertCruiseLine>): Promise<CruiseLine>;
  deleteCruiseLine(id: string): Promise<void>;
  
  createShip(data: InsertShip): Promise<Ship>;
  updateShip(id: string, data: Partial<InsertShip>): Promise<Ship>;
  deleteShip(id: string): Promise<void>;
  getShips(): Promise<Ship[]>;
  
  createDestination(data: InsertDestination): Promise<Destination>;
  updateDestination(id: string, data: Partial<InsertDestination>): Promise<Destination>;
  deleteDestination(id: string): Promise<void>;
  
  createCruiseItinerary(data: InsertCruiseItinerary): Promise<CruiseItinerary>;
  updateCruiseItinerary(id: string, data: Partial<InsertCruiseItinerary>): Promise<CruiseItinerary>;
  deleteCruiseItinerary(id: string): Promise<void>;
  getCruiseItineraries(): Promise<CruiseItinerary[]>;
  
  createCruiseSailing(data: InsertCruiseSailing): Promise<CruiseSailing>;
  updateCruiseSailing(id: string, data: Partial<InsertCruiseSailing>): Promise<CruiseSailing>;
  deleteCruiseSailing(id: string): Promise<void>;
  getAllCruiseSailings(): Promise<CruiseSailing[]>;
}

export interface SearchCruisesParams {
  destination?: string;
  region?: string;
  cruiseType?: 'Ocean' | 'River';
  cruiseLineId?: string;
  departureDate?: string;
  duration?: number;
  maxPrice?: number;
  isSpecialOffer?: boolean;
  sortBy?: 'price' | 'departureDate' | 'duration';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface CruiseSearchResult {
  id: string;
  name: string;
  description: string;
  cruiseLine: string;
  cruiseLineCode: string;
  shipName: string;
  duration: number;
  region: string;
  cruiseType: string;
  departureDate: string;
  returnDate: string;
  departurePort: string;
  basePrice: string;
  currency: string;
  isSpecialOffer: boolean;
  discountPercentage: number;
  images: string[];
  tags: string[];
  highlights: string[];
  availableSlots: number;
}

export interface CruiseDetailsResult extends CruiseSearchResult {
  shipDetails: {
    capacity: number;
    yearBuilt: number;
    description: string;
    amenities: string[];
    images: string[];
  };
  itinerary: {
    day: number;
    destination: string;
    arrivalTime?: string;
    departureTime?: string;
    isSeaDay: boolean;
    activities: string[];
  }[];
  cabinCategories: {
    id: string;
    name: string;
    description: string;
    maxOccupancy: number;
    price: string;
    availableCabins: number;
    amenities: string[];
    images: string[];
  }[];
  inclusions: string[];
}

export interface BookingResult {
  id: string;
  bookingReference: string;
  status: string;
  totalPrice: string;
  currency: string;
  adults: number;
  children: number;
  infants: number;
  cruise: {
    name: string;
    cruiseLine: string;
    shipName: string;
    departureDate: string;
    returnDate: string;
    departurePort: string;
  };
  cabin: {
    name: string;
    description: string;
  };
  createdAt: string;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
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

  async isUserAdmin(userId: string): Promise<boolean> {
    const [user] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId));
    return user?.role === 'admin';
  }

  // Cruise search and display
  async searchCruises(params: SearchCruisesParams): Promise<CruiseSearchResult[]> {
    const {
      destination,
      region,
      cruiseType,
      cruiseLineId,
      departureDate,
      duration,
      maxPrice,
      isSpecialOffer,
      sortBy = 'departureDate',
      sortOrder = 'asc',
      limit = 20,
      offset = 0,
    } = params;

    const query = db
      .select({
        id: cruiseSailings.id,
        name: cruiseItineraries.name,
        description: sql<string>`COALESCE(${cruiseItineraries.description}, '')`,
        cruiseLine: cruiseLines.name,
        cruiseLineCode: cruiseLines.code,
        shipName: ships.name,
        duration: cruiseItineraries.duration,
        region: cruiseItineraries.region,
        cruiseType: cruiseItineraries.cruiseType,
        departureDate: cruiseSailings.departureDate,
        returnDate: cruiseSailings.returnDate,
        departurePort: destinations.name,
        basePrice: cruiseSailings.basePrice,
        currency: cruiseSailings.currency,
        isSpecialOffer: sql<boolean>`COALESCE(${cruiseSailings.isSpecialOffer}, false)`,
        discountPercentage: cruiseSailings.discountPercentage,
        images: cruiseItineraries.images,
        tags: cruiseItineraries.tags,
        highlights: cruiseItineraries.highlights,
        availableSlots: cruiseSailings.availableSlots,
      })
      .from(cruiseSailings)
      .innerJoin(cruiseItineraries, eq(cruiseSailings.itineraryId, cruiseItineraries.id))
      .innerJoin(ships, eq(cruiseItineraries.shipId, ships.id))
      .innerJoin(cruiseLines, eq(cruiseItineraries.cruiseLineId, cruiseLines.id))
      .innerJoin(destinations, eq(cruiseSailings.departurePortId, destinations.id))
      .where(
        and(
          eq(cruiseItineraries.isActive, true),
          gte(cruiseSailings.departureDate, new Date().toISOString().split('T')[0]),
          region ? eq(cruiseItineraries.region, region) : undefined,
          cruiseType ? eq(cruiseItineraries.cruiseType, cruiseType) : undefined,
          cruiseLineId ? eq(cruiseItineraries.cruiseLineId, cruiseLineId) : undefined,
          departureDate ? gte(cruiseSailings.departureDate, departureDate) : undefined,
          duration ? eq(cruiseItineraries.duration, duration) : undefined,
          maxPrice ? lte(cruiseSailings.basePrice, maxPrice.toString()) : undefined,
          isSpecialOffer !== undefined ? eq(cruiseSailings.isSpecialOffer, isSpecialOffer) : undefined,
          destination ? like(destinations.name, `%${destination}%`) : undefined,
        )
      )
      .orderBy(
        sortOrder === 'desc' 
          ? desc(sortBy === 'price' ? cruiseSailings.basePrice : 
                 sortBy === 'duration' ? cruiseItineraries.duration : 
                 cruiseSailings.departureDate)
          : asc(sortBy === 'price' ? cruiseSailings.basePrice : 
                sortBy === 'duration' ? cruiseItineraries.duration : 
                cruiseSailings.departureDate)
      )
      .limit(limit)
      .offset(offset);

    return await query;
  }

  async getFeaturedCruises(): Promise<CruiseSearchResult[]> {
    return this.searchCruises({
      isSpecialOffer: true,
      sortBy: 'departureDate',
      sortOrder: 'asc',
      limit: 12,
    });
  }

  async getCruiseDetails(sailingId: string): Promise<CruiseDetailsResult | undefined> {
    // Get basic cruise details
    const [sailing] = await db
      .select({
        id: cruiseSailings.id,
        name: cruiseItineraries.name,
        description: sql<string>`COALESCE(${cruiseItineraries.description}, '')`,
        cruiseLine: cruiseLines.name,
        cruiseLineCode: cruiseLines.code,
        shipName: ships.name,
        duration: cruiseItineraries.duration,
        region: cruiseItineraries.region,
        cruiseType: cruiseItineraries.cruiseType,
        departureDate: cruiseSailings.departureDate,
        returnDate: cruiseSailings.returnDate,
        departurePort: destinations.name,
        basePrice: cruiseSailings.basePrice,
        currency: cruiseSailings.currency,
        isSpecialOffer: sql<boolean>`COALESCE(${cruiseSailings.isSpecialOffer}, false)`,
        discountPercentage: cruiseSailings.discountPercentage,
        images: cruiseItineraries.images,
        tags: cruiseItineraries.tags,
        highlights: cruiseItineraries.highlights,
        availableSlots: cruiseSailings.availableSlots,
        inclusions: cruiseItineraries.inclusions,
        shipDetails: {
          capacity: ships.capacity,
          yearBuilt: ships.yearBuilt,
          description: ships.description,
          amenities: ships.amenities,
          images: ships.images,
        },
      })
      .from(cruiseSailings)
      .innerJoin(cruiseItineraries, eq(cruiseSailings.itineraryId, cruiseItineraries.id))
      .innerJoin(ships, eq(cruiseItineraries.shipId, ships.id))
      .innerJoin(cruiseLines, eq(cruiseItineraries.cruiseLineId, cruiseLines.id))
      .innerJoin(destinations, eq(cruiseSailings.departurePortId, destinations.id))
      .where(eq(cruiseSailings.id, sailingId));

    if (!sailing) return undefined;

    // Get itinerary details
    const itinerary = await db
      .select({
        day: itineraryPorts.dayNumber,
        destination: destinations.name,
        arrivalTime: itineraryPorts.arrivalTime,
        departureTime: itineraryPorts.departureTime,
        isSeaDay: itineraryPorts.isSeaDay,
        activities: itineraryPorts.activities,
      })
      .from(itineraryPorts)
      .innerJoin(destinations, eq(itineraryPorts.destinationId, destinations.id))
      .where(eq(itineraryPorts.itineraryId, cruiseItineraries.id))
      .orderBy(asc(itineraryPorts.dayNumber));

    // Get cabin categories and prices
    const cabinCategoriesResult = await db
      .select({
        id: cabinCategories.id,
        name: cabinCategories.name,
        description: cabinCategories.description,
        maxOccupancy: cabinCategories.maxOccupancy,
        price: sailingCabinPrices.price,
        availableCabins: sailingCabinPrices.availableCabins,
        amenities: cabinCategories.amenities,
        images: cabinCategories.images,
      })
      .from(sailingCabinPrices)
      .innerJoin(cabinCategories, eq(sailingCabinPrices.cabinCategoryId, cabinCategories.id))
      .where(eq(sailingCabinPrices.sailingId, sailingId));

    return {
      ...sailing,
      shipDetails: {
        capacity: sailing.shipDetails.capacity || 0,
        yearBuilt: sailing.shipDetails.yearBuilt || 0,
        description: sailing.shipDetails.description || '',
        amenities: sailing.shipDetails.amenities || [],
        images: sailing.shipDetails.images || [],
      },
      itinerary: itinerary.map(port => ({
        ...port,
        arrivalTime: port.arrivalTime || undefined,
        departureTime: port.departureTime || undefined,
        isSeaDay: port.isSeaDay || false,
        activities: port.activities || [],
      })),
      cabinCategories: cabinCategoriesResult.map(cat => ({
        ...cat,
        description: cat.description || '',
        amenities: cat.amenities || [],
        images: cat.images || [],
      })),
      inclusions: sailing.inclusions || [],
    };
  }

  // Booking operations
  async createBooking(bookingData: InsertBooking): Promise<Booking> {
    const bookingReference = `TM${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(-4).toUpperCase()}`;
    
    const [booking] = await db
      .insert(bookings)
      .values({
        ...bookingData,
        bookingReference,
      })
      .returning();
    
    return booking;
  }

  async getUserBookings(userId: string): Promise<BookingResult[]> {
    const userBookings = await db
      .select({
        id: bookings.id,
        bookingReference: bookings.bookingReference,
        status: bookings.status,
        totalPrice: bookings.totalPrice,
        currency: bookings.currency,
        adults: bookings.adults,
        children: bookings.children,
        infants: bookings.infants,
        cruiseName: cruiseItineraries.name,
        cruiseLine: cruiseLines.name,
        shipName: ships.name,
        departureDate: cruiseSailings.departureDate,
        returnDate: cruiseSailings.returnDate,
        departurePort: destinations.name,
        cabinName: cabinCategories.name,
        cabinDescription: sql<string>`COALESCE(${cabinCategories.description}, '')`,
        createdAt: bookings.createdAt,
      })
      .from(bookings)
      .innerJoin(cruiseSailings, eq(bookings.sailingId, cruiseSailings.id))
      .innerJoin(cruiseItineraries, eq(cruiseSailings.itineraryId, cruiseItineraries.id))
      .innerJoin(ships, eq(cruiseItineraries.shipId, ships.id))
      .innerJoin(cruiseLines, eq(cruiseItineraries.cruiseLineId, cruiseLines.id))
      .innerJoin(destinations, eq(cruiseSailings.departurePortId, destinations.id))
      .innerJoin(cabinCategories, eq(bookings.cabinCategoryId, cabinCategories.id))
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));

    return userBookings.map(booking => ({
      id: booking.id,
      bookingReference: booking.bookingReference,
      status: booking.status,
      totalPrice: booking.totalPrice,
      currency: booking.currency,
      adults: booking.adults,
      children: booking.children || 0,
      infants: booking.infants || 0,
      cruise: {
        name: booking.cruiseName,
        cruiseLine: booking.cruiseLine,
        shipName: booking.shipName,
        departureDate: booking.departureDate,
        returnDate: booking.returnDate,
        departurePort: booking.departurePort,
      },
      cabin: {
        name: booking.cabinName,
        description: booking.cabinDescription,
      },
      createdAt: booking.createdAt?.toISOString() || '',
    }));
  }

  // Data management
  async getCruiseLines(): Promise<CruiseLine[]> {
    return await db.select().from(cruiseLines).orderBy(asc(cruiseLines.name));
  }

  async getDestinations(): Promise<Destination[]> {
    return await db.select().from(destinations).orderBy(asc(destinations.name));
  }

  async getRegions(): Promise<string[]> {
    const regions = await db
      .selectDistinct({ region: cruiseItineraries.region })
      .from(cruiseItineraries)
      .where(eq(cruiseItineraries.isActive, true))
      .orderBy(asc(cruiseItineraries.region));
    
    return regions.map(r => r.region);
  }

  // Admin operations
  async createCruiseLine(data: InsertCruiseLine): Promise<CruiseLine> {
    const [cruiseLine] = await db.insert(cruiseLines).values(data).returning();
    return cruiseLine;
  }

  async updateCruiseLine(id: string, data: Partial<InsertCruiseLine>): Promise<CruiseLine> {
    const [cruiseLine] = await db
      .update(cruiseLines)
      .set(data)
      .where(eq(cruiseLines.id, id))
      .returning();
    return cruiseLine;
  }

  async deleteCruiseLine(id: string): Promise<void> {
    await db.delete(cruiseLines).where(eq(cruiseLines.id, id));
  }

  async createShip(data: InsertShip): Promise<Ship> {
    const [ship] = await db.insert(ships).values(data).returning();
    return ship;
  }

  async updateShip(id: string, data: Partial<InsertShip>): Promise<Ship> {
    const [ship] = await db
      .update(ships)
      .set(data)
      .where(eq(ships.id, id))
      .returning();
    return ship;
  }

  async deleteShip(id: string): Promise<void> {
    await db.delete(ships).where(eq(ships.id, id));
  }

  async getShips(): Promise<Ship[]> {
    return await db.select().from(ships).orderBy(asc(ships.name));
  }

  async createDestination(data: InsertDestination): Promise<Destination> {
    const [destination] = await db.insert(destinations).values(data).returning();
    return destination;
  }

  async updateDestination(id: string, data: Partial<InsertDestination>): Promise<Destination> {
    const [destination] = await db
      .update(destinations)
      .set(data)
      .where(eq(destinations.id, id))
      .returning();
    return destination;
  }

  async deleteDestination(id: string): Promise<void> {
    await db.delete(destinations).where(eq(destinations.id, id));
  }

  async createCruiseItinerary(data: InsertCruiseItinerary): Promise<CruiseItinerary> {
    const [itinerary] = await db.insert(cruiseItineraries).values(data).returning();
    return itinerary;
  }

  async updateCruiseItinerary(id: string, data: Partial<InsertCruiseItinerary>): Promise<CruiseItinerary> {
    const [itinerary] = await db
      .update(cruiseItineraries)
      .set(data)
      .where(eq(cruiseItineraries.id, id))
      .returning();
    return itinerary;
  }

  async deleteCruiseItinerary(id: string): Promise<void> {
    await db.delete(cruiseItineraries).where(eq(cruiseItineraries.id, id));
  }

  async getCruiseItineraries(): Promise<CruiseItinerary[]> {
    return await db.select().from(cruiseItineraries).orderBy(asc(cruiseItineraries.name));
  }

  async createCruiseSailing(data: InsertCruiseSailing): Promise<CruiseSailing> {
    const [sailing] = await db.insert(cruiseSailings).values(data).returning();
    return sailing;
  }

  async updateCruiseSailing(id: string, data: Partial<InsertCruiseSailing>): Promise<CruiseSailing> {
    const [sailing] = await db
      .update(cruiseSailings)
      .set(data)
      .where(eq(cruiseSailings.id, id))
      .returning();
    return sailing;
  }

  async deleteCruiseSailing(id: string): Promise<void> {
    await db.delete(cruiseSailings).where(eq(cruiseSailings.id, id));
  }

  async getAllCruiseSailings(): Promise<CruiseSailing[]> {
    return await db.select().from(cruiseSailings).orderBy(desc(cruiseSailings.departureDate));
  }
}

export const storage = new DatabaseStorage();
