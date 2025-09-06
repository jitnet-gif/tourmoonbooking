import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertBookingSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Cruise search routes
  app.get('/api/cruises/search', async (req, res) => {
    try {
      const {
        destination,
        region,
        cruiseType,
        cruiseLineId,
        departureDate,
        duration,
        maxPrice,
        isSpecialOffer,
        sortBy,
        sortOrder,
        limit,
        offset,
      } = req.query;

      const searchParams = {
        destination: destination as string,
        region: region as string,
        cruiseType: cruiseType as 'Ocean' | 'River',
        cruiseLineId: cruiseLineId as string,
        departureDate: departureDate as string,
        duration: duration ? parseInt(duration as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        isSpecialOffer: isSpecialOffer === 'true',
        sortBy: sortBy as 'price' | 'departureDate' | 'duration',
        sortOrder: sortOrder as 'asc' | 'desc',
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      };

      const cruises = await storage.searchCruises(searchParams);
      res.json(cruises);
    } catch (error) {
      console.error("Error searching cruises:", error);
      res.status(500).json({ message: "Failed to search cruises" });
    }
  });

  app.get('/api/cruises/featured', async (req, res) => {
    try {
      const featuredCruises = await storage.getFeaturedCruises();
      res.json(featuredCruises);
    } catch (error) {
      console.error("Error fetching featured cruises:", error);
      res.status(500).json({ message: "Failed to fetch featured cruises" });
    }
  });

  app.get('/api/cruises/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const cruise = await storage.getCruiseDetails(id);
      
      if (!cruise) {
        return res.status(404).json({ message: "Cruise not found" });
      }
      
      res.json(cruise);
    } catch (error) {
      console.error("Error fetching cruise details:", error);
      res.status(500).json({ message: "Failed to fetch cruise details" });
    }
  });

  // Data routes
  app.get('/api/cruise-lines', async (req, res) => {
    try {
      const cruiseLines = await storage.getCruiseLines();
      res.json(cruiseLines);
    } catch (error) {
      console.error("Error fetching cruise lines:", error);
      res.status(500).json({ message: "Failed to fetch cruise lines" });
    }
  });

  app.get('/api/destinations', async (req, res) => {
    try {
      const destinations = await storage.getDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      res.status(500).json({ message: "Failed to fetch destinations" });
    }
  });

  app.get('/api/regions', async (req, res) => {
    try {
      const regions = await storage.getRegions();
      res.json(regions);
    } catch (error) {
      console.error("Error fetching regions:", error);
      res.status(500).json({ message: "Failed to fetch regions" });
    }
  });

  // Booking routes (protected)
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        userId,
      });

      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid booking data", 
          errors: error.errors 
        });
      }
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
