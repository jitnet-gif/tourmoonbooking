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
        description: cruiseItineraries.description,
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
        isSpecialOffer: cruiseSailings.isSpecialOffer,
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
      limit: 6,
    });
  }

  async getCruiseDetails(sailingId: string): Promise<CruiseDetailsResult | undefined> {
    // Get basic cruise details
    const [sailing] = await db
      .select({
        id: cruiseSailings.id,
        name: cruiseItineraries.name,
        description: cruiseItineraries.description,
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
        isSpecialOffer: cruiseSailings.isSpecialOffer,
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
    const cabinCategories = await db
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
      shipDetails: sailing.shipDetails,
      itinerary,
      cabinCategories,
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
        cabinDescription: cabinCategories.description,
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
      children: booking.children,
      infants: booking.infants,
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
}

export const storage = new DatabaseStorage();
