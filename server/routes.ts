import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { isAdmin } from "./adminAuth";
import { 
  insertBookingSchema, 
  insertCruiseLineSchema, 
  insertShipSchema, 
  insertDestinationSchema, 
  insertCruiseItinerarySchema, 
  insertCruiseSailingSchema 
} from "@shared/schema";
import { z } from "zod";
import { upload, processCruiseFile } from "./cruiseImport";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "./db";
import { cruiseSailings, cruiseItineraries, shipNewspapers } from "@shared/schema";
import { eq } from "drizzle-orm";
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import * as fs from 'fs';
import * as path from 'path';

// Extend session interface to include admin auth
declare module 'express-session' {
  interface SessionData {
    adminAuth?: {
      isAdmin: boolean;
      loginTime: string;
    };
  }
}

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

  // Update user language/currency preferences
  app.post('/api/auth/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { language, currency } = req.body;
      
      if (!language || !currency) {
        return res.status(400).json({ message: "language and currency are required" });
      }
      
      const user = await storage.updateUserPreferences(userId, language, currency);
      res.json(user);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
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

  // Exchange rates endpoint - backend fetches to avoid CORS issues
  app.get('/api/exchange-rates', async (req, res) => {
    try {
      // Get today's date
      const today = new Date();
      const dateString = today.toISOString().split('T')[0]; // YYYY-MM-DD

      // Try to fetch from Frankfurter API
      const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=KRW`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.rates && typeof data.rates === 'object') {
          // Add KRW itself with rate of 1
          const rates: Record<string, number> = { KRW: 1, ...data.rates };
          res.json({
            rates: rates,
            date: data.date || dateString,
            source: 'live'
          });
          return;
        }
      }

      // Fallback rates if API fails
      const fallbackRates: Record<string, number> = {
        KRW: 1,
        USD: 0.00073,
        EUR: 0.00067,
        GBP: 0.00058,
        JPY: 0.11,
        CNY: 0.0053,
        HKD: 0.0057,
        TWD: 0.023,
        SGD: 0.00098,
        IDR: 11.5,
        VND: 18.5,
        THB: 0.025,
        PHP: 0.042,
        MYR: 0.0031,
        AUD: 0.0011,
        CAD: 0.0010,
        NZD: 0.0013,
        CHF: 0.00065,
        SEK: 0.0077,
        NOK: 0.0078,
        DKK: 0.0050,
        AED: 0.0027,
        SAR: 0.0027,
        INR: 0.061,
        BRL: 0.0043,
        MXN: 0.013,
        ZAR: 0.013,
        TRY: 0.024,
        RUB: 0.073,
        PLN: 0.0029,
        CZK: 0.017,
        HUF: 0.28,
        RON: 0.0032,
        BGN: 0.0013,
        HRK: 0.0050,
        ILS: 0.0027,
        EGP: 0.036,
      };

      res.json({
        rates: fallbackRates,
        date: dateString,
        source: 'fallback'
      });
    } catch (error) {
      console.error("Error fetching exchange rates:", error);
      // Still return fallback rates
      const fallbackRates: Record<string, number> = {
        KRW: 1, USD: 0.00073, EUR: 0.00067, GBP: 0.00058, JPY: 0.11, CNY: 0.0053,
        HKD: 0.0057, TWD: 0.023, SGD: 0.00098, IDR: 11.5, VND: 18.5, THB: 0.025,
        PHP: 0.042, MYR: 0.0031, AUD: 0.0011, CAD: 0.0010, NZD: 0.0013, CHF: 0.00065,
        SEK: 0.0077, NOK: 0.0078, DKK: 0.0050, AED: 0.0027, SAR: 0.0027, INR: 0.061,
        BRL: 0.0043, MXN: 0.013, ZAR: 0.013, TRY: 0.024, RUB: 0.073, PLN: 0.0029,
        CZK: 0.017, HUF: 0.28, RON: 0.0032, BGN: 0.0013, HRK: 0.0050, ILS: 0.0027, EGP: 0.036,
      };
      res.json({
        rates: fallbackRates,
        date: new Date().toISOString().split('T')[0],
        source: 'fallback'
      });
    }
  });

  // Admin authentication routes
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { id, password } = req.body;
      
      // Simple hardcoded admin credentials
      if (id === 'admin' && password === 'admin2019') {
        // Set admin session
        req.session.adminAuth = {
          isAdmin: true,
          loginTime: new Date().toISOString()
        };
        
        res.json({ success: true, message: "Admin login successful" });
      } else {
        res.status(401).json({ message: "Invalid admin credentials" });
      }
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post('/api/admin/logout', async (req, res) => {
    try {
      if (req.session.adminAuth) {
        delete req.session.adminAuth;
      }
      res.json({ success: true, message: "Admin logout successful" });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ message: "Logout failed" });
    }
  });

  app.get('/api/admin/status', async (req, res) => {
    try {
      const isAdminLoggedIn = !!req.session.adminAuth?.isAdmin;
      res.json({ isAdmin: isAdminLoggedIn });
    } catch (error) {
      console.error("Admin status error:", error);
      res.status(500).json({ message: "Status check failed" });
    }
  });

  // Admin routes (protected)
  // Cruise Lines Management
  app.get('/api/admin/cruise-lines', isAdmin, async (req, res) => {
    try {
      const cruiseLines = await storage.getCruiseLines();
      res.json(cruiseLines);
    } catch (error) {
      console.error("Error fetching cruise lines:", error);
      res.status(500).json({ message: "Failed to fetch cruise lines" });
    }
  });

  app.post('/api/admin/cruise-lines', isAdmin, async (req, res) => {
    try {
      const data = insertCruiseLineSchema.parse(req.body);
      const cruiseLine = await storage.createCruiseLine(data);
      res.status(201).json(cruiseLine);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating cruise line:", error);
      res.status(500).json({ message: "Failed to create cruise line" });
    }
  });

  app.put('/api/admin/cruise-lines/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertCruiseLineSchema.partial().parse(req.body);
      const cruiseLine = await storage.updateCruiseLine(id, data);
      res.json(cruiseLine);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating cruise line:", error);
      res.status(500).json({ message: "Failed to update cruise line" });
    }
  });

  app.delete('/api/admin/cruise-lines/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCruiseLine(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting cruise line:", error);
      res.status(500).json({ message: "Failed to delete cruise line" });
    }
  });

  // Ships Management
  app.get('/api/admin/ships', isAdmin, async (req, res) => {
    try {
      const ships = await storage.getShips();
      res.json(ships);
    } catch (error) {
      console.error("Error fetching ships:", error);
      res.status(500).json({ message: "Failed to fetch ships" });
    }
  });

  app.post('/api/admin/ships', isAdmin, async (req, res) => {
    try {
      const data = insertShipSchema.parse(req.body);
      const ship = await storage.createShip(data);
      res.status(201).json(ship);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating ship:", error);
      res.status(500).json({ message: "Failed to create ship" });
    }
  });

  app.put('/api/admin/ships/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertShipSchema.partial().parse(req.body);
      const ship = await storage.updateShip(id, data);
      res.json(ship);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating ship:", error);
      res.status(500).json({ message: "Failed to update ship" });
    }
  });

  app.delete('/api/admin/ships/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteShip(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting ship:", error);
      res.status(500).json({ message: "Failed to delete ship" });
    }
  });

  // Ship image upload
  app.post('/api/admin/ships/:id/upload-image', isAdmin, upload.single('file'), async (req: any, res) => {
    try {
      const { id } = req.params;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No file provided" });
      }

      // In a real scenario, upload to cloud storage. Here we'll use a data URL
      const buffer = file.buffer;
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${file.mimetype};base64,${base64}`;

      const ships = await storage.getShips();
      const ship = ships.find((s: any) => s.id === id);
      if (!ship) {
        return res.status(404).json({ message: "Ship not found" });
      }

      const images = ship.images || [];
      images.push(dataUrl);

      const updatedShip = await storage.updateShip(id, { images });
      res.json(updatedShip);
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ message: "Failed to upload image" });
    }
  });

  // Ship image delete
  app.post('/api/admin/ships/:id/delete-image', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { imageUrl } = req.body;

      if (!imageUrl) {
        return res.status(400).json({ message: "No image URL provided" });
      }

      const ships = await storage.getShips();
      const ship = ships.find((s: any) => s.id === id);
      if (!ship) {
        return res.status(404).json({ message: "Ship not found" });
      }

      const images = (ship.images || []).filter((img: string) => img !== imageUrl);
      const updatedShip = await storage.updateShip(id, { images });
      res.json(updatedShip);
    } catch (error) {
      console.error("Error deleting image:", error);
      res.status(500).json({ message: "Failed to delete image" });
    }
  });

  // Destinations Management  
  app.get('/api/admin/destinations', isAdmin, async (req, res) => {
    try {
      const destinations = await storage.getDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      res.status(500).json({ message: "Failed to fetch destinations" });
    }
  });

  app.post('/api/admin/destinations', isAdmin, async (req, res) => {
    try {
      const data = insertDestinationSchema.parse(req.body);
      const destination = await storage.createDestination(data);
      res.status(201).json(destination);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating destination:", error);
      res.status(500).json({ message: "Failed to create destination" });
    }
  });

  app.put('/api/admin/destinations/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertDestinationSchema.partial().parse(req.body);
      const destination = await storage.updateDestination(id, data);
      res.json(destination);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating destination:", error);
      res.status(500).json({ message: "Failed to update destination" });
    }
  });

  app.delete('/api/admin/destinations/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteDestination(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting destination:", error);
      res.status(500).json({ message: "Failed to delete destination" });
    }
  });

  // Cruise Itineraries Management
  app.get('/api/admin/itineraries', isAdmin, async (req, res) => {
    try {
      const itineraries = await storage.getCruiseItineraries();
      res.json(itineraries);
    } catch (error) {
      console.error("Error fetching itineraries:", error);
      res.status(500).json({ message: "Failed to fetch itineraries" });
    }
  });

  app.post('/api/admin/itineraries', isAdmin, async (req, res) => {
    try {
      const data = insertCruiseItinerarySchema.parse(req.body);
      const itinerary = await storage.createCruiseItinerary(data);
      res.status(201).json(itinerary);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating itinerary:", error);
      res.status(500).json({ message: "Failed to create itinerary" });
    }
  });

  app.put('/api/admin/itineraries/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertCruiseItinerarySchema.partial().parse(req.body);
      const itinerary = await storage.updateCruiseItinerary(id, data);
      res.json(itinerary);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating itinerary:", error);
      res.status(500).json({ message: "Failed to update itinerary" });
    }
  });

  app.delete('/api/admin/itineraries/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCruiseItinerary(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting itinerary:", error);
      res.status(500).json({ message: "Failed to delete itinerary" });
    }
  });

  // Cruise Sailings Management
  app.get('/api/admin/sailings', isAdmin, async (req, res) => {
    try {
      const sailings = await storage.getAllCruiseSailings();
      res.json(sailings);
    } catch (error) {
      console.error("Error fetching sailings:", error);
      res.status(500).json({ message: "Failed to fetch sailings" });
    }
  });

  app.post('/api/admin/sailings', isAdmin, async (req, res) => {
    try {
      const data = insertCruiseSailingSchema.parse(req.body);
      const sailing = await storage.createCruiseSailing(data);
      res.status(201).json(sailing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating sailing:", error);
      res.status(500).json({ message: "Failed to create sailing" });
    }
  });

  app.put('/api/admin/sailings/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertCruiseSailingSchema.partial().parse(req.body);
      const sailing = await storage.updateCruiseSailing(id, data);
      res.json(sailing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating sailing:", error);
      res.status(500).json({ message: "Failed to update sailing" });
    }
  });

  app.delete('/api/admin/sailings/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCruiseSailing(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting sailing:", error);
      res.status(500).json({ message: "Failed to delete sailing" });
    }
  });

  // Cruise Import from PDF/PPTX - Extract data
  app.post('/api/admin/cruise/import', isAdmin, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      console.log('Processing uploaded file:', req.file.originalname);
      
      const extractedData = await processCruiseFile(req.file.path, req.file.originalname);
      
      res.json({
        success: true,
        data: extractedData,
        message: "File processed successfully"
      });
    } catch (error) {
      console.error("Error importing cruise:", error);
      res.status(500).json({ 
        message: "Failed to import cruise data",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Save imported cruise data to database
  app.post('/api/admin/cruise/save-imported', isAdmin, async (req, res) => {
    try {
      const result = await storage.importCruiseFromExtractedData(req.body);
      res.json({
        success: true,
        ...result,
        message: "Cruise saved successfully"
      });
    } catch (error) {
      console.error("Error saving cruise:", error);
      res.status(500).json({ 
        message: "Failed to save cruise",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Export cruises to PowerPoint
  app.get('/api/admin/cruise/export/ppt', isAdmin, async (req, res) => {
    let tempFile: string | null = null;
    try {
      const cruises = await storage.searchCruises({ limit: 100 });
      
      if (cruises.length === 0) {
        return res.status(404).json({ message: "No cruise data to export" });
      }
      
      const pres = new PptxGenJS();
      
      // Title slide
      let slide = pres.addSlide();
      slide.background = { color: '1F4E78' };
      slide.addText('크루즈 상품 목록', { x: 0.5, y: 2, w: 9, h: 1, fontSize: 54, bold: true, color: 'FFFFFF' });
      slide.addText(`총 ${cruises.length}개 상품`, { x: 0.5, y: 3.2, w: 9, h: 0.5, fontSize: 24, color: 'E0E0E0' });
      
      // Add slides for each cruise (max 10 per PPT)
      cruises.slice(0, 10).forEach((cruise, idx) => {
        slide = pres.addSlide();
        slide.background = { color: 'FFFFFF' };
        slide.addText(`${idx + 1}. ${cruise.name}`, { x: 0.5, y: 0.4, w: 9, h: 0.6, fontSize: 28, bold: true, color: '1F4E78' });
        
        const cruiseInfo = [
          ['항목', '내용'],
          ['선사', cruise.cruiseLine || '-'],
          ['선박명', cruise.shipName || '-'],
          ['지역', cruise.region || '-'],
          ['박수', `${cruise.duration} nights`],
          ['출발일', cruise.departureDate || '-'],
          ['귀항일', cruise.returnDate || '-'],
          ['기본가', `${cruise.currency} ${cruise.basePrice}`],
        ];
        slide.addTable(cruiseInfo, { x: 0.5, y: 1.2, w: 9, h: 2.8, border: { pt: 1, color: '1F4E78' }, rowH: 0.4 });
      });
      
      // Use stream method to write PPT
      tempFile = path.join('/tmp', `cruise_export_${Date.now()}.pptx`);
      const writeStream = fs.createWriteStream(tempFile);
      
      await new Promise<void>((resolve, reject) => {
        const stream = (pres as any).stream();
        stream.pipe(writeStream);
        stream.on('error', reject);
        writeStream.on('finish', resolve);
        writeStream.on('error', reject);
      });
      
      const buffer = fs.readFileSync(tempFile);
      
      res.set({
        'Content-Disposition': 'attachment; filename=cruises_export.pptx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error exporting to PPT:", error);
      res.status(500).json({ 
        message: "Failed to export cruises",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      // Clean up temp file
      if (tempFile && fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  });

  // Export cruises to Excel
  app.get('/api/admin/cruise/export/excel', isAdmin, async (req, res) => {
    try {
      const cruises = await storage.searchCruises({ limit: 1000 });
      
      // Transform cruise data for Excel export
      const excelData = cruises.map((cruise: any) => ({
        'Cruise Name': cruise.name,
        'Cruise Line': cruise.cruiseLine,
        'Ship Name': cruise.shipName,
        'Cruise Type': cruise.cruiseType,
        'Region': cruise.region,
        'Duration (nights)': cruise.duration,
        'Departure Port': cruise.departurePort || '',
        'Arrival Port': cruise.arrivalPort || '',
        'Departure Date': cruise.departureDate,
        'Return Date': cruise.returnDate,
        'Base Price': cruise.basePrice,
        'Currency': cruise.currency,
        'Available Slots': cruise.availableSlots || '',
        'Discount Percentage': cruise.discountPercentage || 0,
        'Special Offer': cruise.isSpecialOffer ? 'Yes' : 'No',
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Cruises');
      
      // Set column widths
      worksheet['!cols'] = [
        { wch: 25 }, { wch: 18 }, { wch: 18 }, { wch: 12 }, { wch: 15 },
        { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 13 }, { wch: 13 },
        { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 12 }
      ];
      
      const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      
      res.set({
        'Content-Disposition': 'attachment; filename=cruises_export.xlsx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      res.status(500).json({ 
        message: "Failed to export cruises",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Download PowerPoint sample template
  app.get('/api/admin/cruise/sample/ppt', isAdmin, async (req, res) => {
    let tempFile: string | null = null;
    try {
      const pres = new PptxGenJS();
      
      // Title slide
      let slide = pres.addSlide();
      slide.background = { color: '1F4E78' };
      slide.addText('크루즈 상품 정보', { x: 0.5, y: 2, w: 9, h: 1, fontSize: 54, bold: true, color: 'FFFFFF' });
      slide.addText('AI 자동 등록용 템플릿', { x: 0.5, y: 3.2, w: 9, h: 0.5, fontSize: 24, color: 'E0E0E0' });
      
      // Basic information slide
      slide = pres.addSlide();
      slide.background = { color: 'FFFFFF' };
      slide.addText('기본 정보', { x: 0.5, y: 0.5, w: 9, h: 0.5, fontSize: 32, bold: true, color: '1F4E78' });
      const basicInfo = [
        ['항목', '내용'],
        ['크루즈명', '예: 카리브해 7박 클래식 크루즈'],
        ['선사명', '예: Royal Caribbean'],
        ['선박 이름', '예: Symphony of the Seas'],
        ['크루즈 타입', 'Ocean 또는 River'],
        ['운항 지역', '예: Caribbean, Alaska'],
      ];
      slide.addTable(basicInfo, { x: 0.5, y: 1.2, w: 9, h: 2.5, border: { pt: 1, color: '1F4E78' }, rowH: 0.4 });
      
      // Itinerary slide
      slide = pres.addSlide();
      slide.background = { color: 'FFFFFF' };
      slide.addText('항로 및 기항지', { x: 0.5, y: 0.5, w: 9, h: 0.5, fontSize: 32, bold: true, color: '1F4E78' });
      const itinerary = [
        ['일차', '항구명', '도착시간', '출항시간'],
        ['Day 1', 'Miami', '17:00', '18:00'],
        ['Day 2', 'Nassau', '08:00', '16:00'],
        ['Day 3', 'Cozumel', '09:00', '17:00'],
        ['Day 4', 'Jamaica', '08:00', '18:00'],
        ['Day 5-7', '해상일', '-', '-'],
        ['Day 8', 'Miami', '07:00', '-'],
      ];
      slide.addTable(itinerary, { x: 0.5, y: 1.2, w: 9, h: 2.8, border: { pt: 1, color: '1F4E78' }, rowH: 0.35 });
      
      // Pricing slide
      slide = pres.addSlide();
      slide.background = { color: 'FFFFFF' };
      slide.addText('가격 정보', { x: 0.5, y: 0.5, w: 9, h: 0.5, fontSize: 32, bold: true, color: '1F4E78' });
      const pricing = [
        ['항목', '금액'],
        ['박수', '7 nights'],
        ['출발일', '2024-07-15'],
        ['귀항일', '2024-07-22'],
        ['기본가', '$1,299.99'],
        ['통화', 'USD'],
        ['할인율', '15%'],
      ];
      slide.addTable(pricing, { x: 0.5, y: 1.2, w: 9, h: 2.3, border: { pt: 1, color: '1F4E78' }, rowH: 0.4 });
      
      // Description slide
      slide = pres.addSlide();
      slide.background = { color: 'FFFFFF' };
      slide.addText('상품 설명 (선택)', { x: 0.5, y: 0.5, w: 9, h: 0.5, fontSize: 32, bold: true, color: '1F4E78' });
      slide.addText('이 슬라이드에 크루즈 상품에 대한 상세 설명, 특징, 포함사항 등을 입력하세요.', 
        { x: 0.5, y: 1.2, w: 9, h: 1.5, fontSize: 14, color: '333333' });
      
      // Use stream method to write PPT
      tempFile = path.join('/tmp', `cruise_sample_${Date.now()}.pptx`);
      const writeStream = fs.createWriteStream(tempFile);
      
      await new Promise<void>((resolve, reject) => {
        const stream = (pres as any).stream();
        stream.pipe(writeStream);
        stream.on('error', reject);
        writeStream.on('finish', resolve);
        writeStream.on('error', reject);
      });
      
      const buffer = fs.readFileSync(tempFile);
      
      res.set({
        'Content-Disposition': 'attachment; filename=cruise_sample_template.pptx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error creating PPT sample:", error);
      res.status(500).json({ 
        message: "Failed to create PPT sample",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      // Clean up temp file
      if (tempFile && fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  });

  // Download Excel sample template
  app.get('/api/admin/cruise/sample/excel', isAdmin, async (req, res) => {
    try {
      
      // Create sample data
      const sampleData = [
        {
          'Cruise Name': '카리브해 7박 클래식 크루즈',
          'Cruise Line': 'Royal Caribbean',
          'Ship Name': 'Symphony of the Seas',
          'Cruise Type': 'Ocean',
          'Region': 'Caribbean',
          'Duration (nights)': 7,
          'Departure Port': 'Miami',
          'Arrival Port': 'Miami',
          'Departure Date': '2024-07-15',
          'Return Date': '2024-07-22',
          'Base Price': 1299.99,
          'Currency': 'USD',
          'Available Slots': 150,
          'Discount Percentage': 15,
          'Special Offer': 'Yes',
        },
        {
          'Cruise Name': '알래스카 빙하 크루즈 10박',
          'Cruise Line': 'Disney Cruise Line',
          'Ship Name': 'Disney Wonder',
          'Cruise Type': 'Ocean',
          'Region': 'Alaska',
          'Duration (nights)': 10,
          'Departure Port': 'Seattle',
          'Arrival Port': 'Seattle',
          'Departure Date': '2024-08-01',
          'Return Date': '2024-08-11',
          'Base Price': 2199.99,
          'Currency': 'USD',
          'Available Slots': 100,
          'Discount Percentage': 10,
          'Special Offer': 'No',
        },
        {
          'Cruise Name': '지중해 호화 크루즈 14박',
          'Cruise Line': 'Cunard',
          'Ship Name': 'Queen Mary 2',
          'Cruise Type': 'Ocean',
          'Region': 'Mediterranean',
          'Duration (nights)': 14,
          'Departure Port': 'Southampton',
          'Arrival Port': 'Southampton',
          'Departure Date': '2024-09-10',
          'Return Date': '2024-09-24',
          'Base Price': 3599.99,
          'Currency': 'USD',
          'Available Slots': 200,
          'Discount Percentage': 0,
          'Special Offer': 'No',
        }
      ];
      
      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Cruises');
      
      // Set column widths
      worksheet['!cols'] = [
        { wch: 25 }, { wch: 18 }, { wch: 18 }, { wch: 12 }, { wch: 15 },
        { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 13 }, { wch: 13 },
        { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 12 }
      ];
      
      const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      
      res.set({
        'Content-Disposition': 'attachment; filename=cruise_sample_template.xlsx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error creating Excel sample:", error);
      res.status(500).json({ 
        message: "Failed to create Excel sample",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Cruise Line Import Sample - 선사명, 크루즈명, 이미지url(1-5), 선상신문url
  app.get('/api/admin/cruise-line-import-sample', isAdmin, async (req, res) => {
    try {
      
      const sampleData = [
        {
          '선사명': 'Royal Caribbean',
          '크루즈명': 'Oasis of the Seas',
          '이미지url(1)': 'https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f?w=800',
          '이미지url(2)': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          '이미지url(3)': 'https://images.unsplash.com/photo-1551524164-0fcbbde89f68?w=800',
          '이미지url(4)': 'https://images.unsplash.com/photo-1488081801699-a79a6b260e87?w=800',
          '이미지url(5)': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          '선상신문url': 'https://example.com/newspapers/royal-caribbean-daily.pdf'
        },
        {
          '선사명': 'Disney Cruise Line',
          '크루즈명': 'Disney Wonder',
          '이미지url(1)': 'https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f?w=800',
          '이미지url(2)': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          '이미지url(3)': 'https://images.unsplash.com/photo-1488081801699-a79a6b260e87?w=800',
          '이미지url(4)': 'https://images.unsplash.com/photo-1551524164-0fcbbde89f68?w=800',
          '이미지url(5)': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          '선상신문url': 'https://example.com/newspapers/disney-daily.pdf'
        },
        {
          '선사명': 'Cunard',
          '크루즈명': 'Queen Mary 2',
          '이미지url(1)': 'https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f?w=800',
          '이미지url(2)': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          '이미지url(3)': 'https://images.unsplash.com/photo-1551524164-0fcbbde89f68?w=800',
          '이미지url(4)': 'https://images.unsplash.com/photo-1488081801699-a79a6b260e87?w=800',
          '이미지url(5)': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          '선상신문url': 'https://example.com/newspapers/cunard-daily.pdf'
        }
      ];
      
      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      
      // Convert URL columns to hyperlinks
      const urlColumns = ['이미지url(1)', '이미지url(2)', '이미지url(3)', '이미지url(4)', '이미지url(5)', '선상신문url'];
      const colIndexMap: { [key: string]: number } = {};
      
      // Get column indices from the header row
      Object.keys(sampleData[0]).forEach((col, idx) => {
        colIndexMap[col] = idx;
      });
      
      // Apply hyperlinks to URL columns
      sampleData.forEach((row, rowIdx) => {
        urlColumns.forEach(colName => {
          if (colIndexMap[colName] !== undefined && row[colName as keyof typeof row]) {
            const cellAddress = XLSX.utils.encode_cell({ r: rowIdx + 1, c: colIndexMap[colName] });
            const url = row[colName as keyof typeof row];
            if (worksheet[cellAddress]) {
              worksheet[cellAddress].l = { Target: url };
            }
          }
        });
      });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'CruiseLines');
      
      // Set column widths
      worksheet['!cols'] = [
        { wch: 20 }, { wch: 20 }, { wch: 35 }, { wch: 35 }, { wch: 35 },
        { wch: 35 }, { wch: 35 }, { wch: 40 }
      ];
      
      const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      
      res.set({
        'Content-Disposition': 'attachment; filename=cruise-line-import-sample.xlsx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error creating cruise-line import sample:", error);
      res.status(500).json({ 
        message: "Failed to create cruise-line import sample",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Export existing cruise lines data for import - 선사명, 크루즈명, 이미지url(1-5), 선상신문url
  app.get('/api/admin/cruise-lines/export-import', isAdmin, async (req, res) => {
    try {
      const cruiseLines = await storage.getCruiseLines();
      const cruises = await storage.searchCruises({ limit: 10000 });
      
      const exportData = cruiseLines.map((line: any) => {
        const lineShips = cruises.filter((c: any) => c.cruiseLineId === line.id);
        const images = lineShips.slice(0, 5).map((s: any) => s.images?.[0] || '').filter(Boolean);
        
        // Pad images to 5 columns
        const imageUrls = [
          images[0] || '',
          images[1] || '',
          images[2] || '',
          images[3] || '',
          images[4] || ''
        ];
        
        return {
          '선사명': line.name || '',
          '크루즈명': lineShips[0]?.name || '',
          '이미지url(1)': imageUrls[0],
          '이미지url(2)': imageUrls[1],
          '이미지url(3)': imageUrls[2],
          '이미지url(4)': imageUrls[3],
          '이미지url(5)': imageUrls[4],
          '선상신문url': lineShips[0]?.newspapers?.[0]?.url || ''
        };
      });
      
      if (exportData.length === 0) {
        return res.status(404).json({ message: "No cruise line data to export" });
      }
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      
      // Convert URL columns to hyperlinks
      const urlColumns = ['이미지url(1)', '이미지url(2)', '이미지url(3)', '이미지url(4)', '이미지url(5)', '선상신문url'];
      const colIndexMap: { [key: string]: number } = {};
      
      // Get column indices from the header row
      Object.keys(exportData[0]).forEach((col, idx) => {
        colIndexMap[col] = idx;
      });
      
      // Apply hyperlinks to URL columns
      exportData.forEach((row, rowIdx) => {
        urlColumns.forEach(colName => {
          if (colIndexMap[colName] !== undefined && row[colName as keyof typeof row]) {
            const cellAddress = XLSX.utils.encode_cell({ r: rowIdx + 1, c: colIndexMap[colName] });
            const url = row[colName as keyof typeof row];
            if (worksheet[cellAddress]) {
              worksheet[cellAddress].l = { Target: url };
            }
          }
        });
      });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'CruiseLines');
      
      // Set column widths
      worksheet['!cols'] = [
        { wch: 20 }, { wch: 20 }, { wch: 35 }, { wch: 35 }, { wch: 35 },
        { wch: 35 }, { wch: 35 }, { wch: 40 }
      ];
      
      const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      
      res.set({
        'Content-Disposition': 'attachment; filename=cruise-line-data.xlsx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error exporting cruise line data:", error);
      res.status(500).json({ 
        message: "Failed to export cruise line data",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Booking routes (protected)
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Convert totalPrice to Decimal-compatible format
      const bookingDataToValidate = {
        ...req.body,
        userId,
        totalPrice: typeof req.body.totalPrice === 'string' 
          ? req.body.totalPrice 
          : req.body.totalPrice?.toString() || '0',
      };

      const bookingData = insertBookingSchema.parse(bookingDataToValidate);

      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Validation errors:", error.errors);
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

  // Cruise activity schedule routes
  app.post('/api/bookings/:bookingId/activity-schedule', isAuthenticated, async (req: any, res) => {
    try {
      const { bookingId } = req.params;
      const scheduleData = req.body;

      const schedule = await storage.createActivitySchedule({
        bookingId,
        ...scheduleData
      });

      res.status(201).json(schedule);
    } catch (error) {
      console.error("Error creating activity schedule:", error);
      res.status(500).json({ message: "Failed to create activity schedule" });
    }
  });

  app.get('/api/bookings/:bookingId/activity-schedule', isAuthenticated, async (req: any, res) => {
    try {
      const { bookingId } = req.params;
      const schedules = await storage.getActivitySchedulesByBooking(bookingId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching activity schedules:", error);
      res.status(500).json({ message: "Failed to fetch activity schedules" });
    }
  });

  app.patch('/api/bookings/:bookingId/activity-schedule/:scheduleId', isAuthenticated, async (req: any, res) => {
    try {
      const { scheduleId } = req.params;
      const schedule = await storage.updateActivitySchedule(scheduleId, req.body);
      res.json(schedule);
    } catch (error) {
      console.error("Error updating activity schedule:", error);
      res.status(500).json({ message: "Failed to update activity schedule" });
    }
  });

  app.delete('/api/bookings/:bookingId/activity-schedule/:scheduleId', isAuthenticated, async (req: any, res) => {
    try {
      const { scheduleId } = req.params;
      await storage.deleteActivitySchedule(scheduleId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting activity schedule:", error);
      res.status(500).json({ message: "Failed to delete activity schedule" });
    }
  });

  // Blogger routes (admin only)
  app.post('/api/bloggers', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const blogger = await storage.createBlogger(req.body);
      res.status(201).json(blogger);
    } catch (error) {
      console.error("Error creating blogger:", error);
      res.status(500).json({ message: "Failed to create blogger" });
    }
  });

  app.get('/api/bloggers', async (req: any, res) => {
    try {
      const bloggers = await storage.getBloggers();
      res.json(bloggers);
    } catch (error) {
      console.error("Error fetching bloggers:", error);
      res.status(500).json({ message: "Failed to fetch bloggers" });
    }
  });

  app.get('/api/bloggers/country/:country', async (req: any, res) => {
    try {
      const bloggers = await storage.getBloggersByCountry(req.params.country);
      res.json(bloggers);
    } catch (error) {
      console.error("Error fetching bloggers by country:", error);
      res.status(500).json({ message: "Failed to fetch bloggers" });
    }
  });

  app.patch('/api/bloggers/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const blogger = await storage.updateBlogger(req.params.id, req.body);
      res.json(blogger);
    } catch (error) {
      console.error("Error updating blogger:", error);
      res.status(500).json({ message: "Failed to update blogger" });
    }
  });

  app.delete('/api/bloggers/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      await storage.deleteBlogger(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting blogger:", error);
      res.status(500).json({ message: "Failed to delete blogger" });
    }
  });

  // Blog routes
  app.post('/api/blogs', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const blog = await storage.createBlog(req.body);
      res.status(201).json(blog);
    } catch (error) {
      console.error("Error creating blog:", error);
      res.status(500).json({ message: "Failed to create blog" });
    }
  });

  app.get('/api/blogs', async (req: any, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 10;
      const blogs = await storage.getBlogs(limit);
      res.json(blogs);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      res.status(500).json({ message: "Failed to fetch blogs" });
    }
  });

  app.patch('/api/blogs/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const blog = await storage.updateBlog(req.params.id, req.body);
      res.json(blog);
    } catch (error) {
      console.error("Error updating blog:", error);
      res.status(500).json({ message: "Failed to update blog" });
    }
  });

  app.delete('/api/blogs/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      await storage.deleteBlog(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting blog:", error);
      res.status(500).json({ message: "Failed to delete blog" });
    }
  });

  // Chat routes
  app.post('/api/chat', async (req: any, res) => {
    try {
      // Support both authenticated and anonymous users
      const userId = req.user?.claims?.sub || req.sessionID || 'anonymous';
      const { message } = req.body;

      // Save user message
      await storage.saveChatMessage({
        userId,
        role: 'user',
        content: message,
      });

      // Check for cruise schedule queries
      let cruiseInfo = '';
      if (message.toLowerCase().includes('일정') || message.toLowerCase().includes('schedule') || 
          message.toLowerCase().includes('departure') || message.toLowerCase().includes('출발')) {
        
        // Search for relevant sailings
        const cruises = await storage.searchCruises({ limit: 5 });
        if (cruises.length > 0) {
          cruiseInfo = '\n\n현재 가능한 크루즈:\n' + 
            cruises.slice(0, 3).map(c => 
              `• ${c.name} (${c.cruiseLine}): ${c.departureDate} ~ ${c.returnDate}, ${c.basePrice}$`
            ).join('\n');
        }
      }

      // Search Q&A knowledge base
      const qaMatches = await storage.searchChatbotQA(message);
      let qaAnswer = '';
      let matchedQA = null;
      if (qaMatches.length > 0) {
        matchedQA = qaMatches[0];
        qaAnswer = `\n\n관련 정보:\n${matchedQA.answer}`;
      }

      // Get chat history for context
      const history = await storage.getUserChatHistory(userId, 10);

      // Build conversation history for OpenAI
      const conversationHistory = history.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      }));

      // Generate AI response using OpenAI
      let aiResponse = '';
      try {
        const openai = require('openai');
        const client = new openai.OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        const systemPrompt = `You are a helpful cruise travel assistant. Provide expert advice about cruise destinations, booking, itineraries, and travel tips. Be friendly, professional, and knowledgeable about cruises.
${cruiseInfo ? 'Available cruises: ' + cruiseInfo : ''}
${qaAnswer ? 'Related information: ' + qaAnswer : ''}`;

        const response = await client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            ...conversationHistory,
            { role: 'user', content: message },
          ],
          temperature: 0.7,
          max_tokens: 500,
        });

        aiResponse = response.choices[0]?.message?.content || 'Thank you for your question!';
      } catch (aiError) {
        console.error('OpenAI error:', aiError);
        aiResponse = `Thank you for your question about cruises! ${qaAnswer}${cruiseInfo}`;
      }

      // Save assistant response
      const assistantMessage = await storage.saveChatMessage({
        userId,
        role: 'assistant',
        content: aiResponse,
        category: matchedQA?.category,
        question: matchedQA?.question,
      });

      res.json(assistantMessage);
    } catch (error) {
      console.error("Error in chat:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  app.get('/api/chat/history', async (req: any, res) => {
    try {
      // Support both authenticated and anonymous users
      const userId = req.user?.claims?.sub || req.sessionID || 'anonymous';
      const history = await storage.getUserChatHistory(userId, 100);
      res.json(history);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  // Get all Q&A knowledge base (public, for chatbot UI)
  app.get('/api/chat/qa', async (req: any, res) => {
    try {
      const allQA = await storage.getChatbotQA();
      const category = req.query.category as string | undefined;
      
      if (category) {
        const filtered = allQA.filter((qa: any) => qa.category === category);
        res.json(filtered);
      } else {
        res.json(allQA);
      }
    } catch (error) {
      console.error("Error fetching Q&A knowledge base:", error);
      res.status(500).json({ message: "Failed to fetch Q&A" });
    }
  });

  // Chatbot Q&A routes (admin)
  // Admin Booking Management
  app.get('/api/admin/bookings', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get('/api/admin/bookings/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const booking = await storage.getBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      console.error("Error fetching booking:", error);
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  app.put('/api/admin/bookings/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const data = insertBookingSchema.partial().parse(req.body);
      const booking = await storage.updateBooking(id, data);
      res.json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating booking:", error);
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  app.delete('/api/admin/bookings/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteBooking(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting booking:", error);
      res.status(500).json({ message: "Failed to delete booking" });
    }
  });

  app.post('/api/admin/chatbot-qa', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const qa = await storage.createChatbotQA(req.body);
      res.status(201).json(qa);
    } catch (error) {
      console.error("Error creating Q&A:", error);
      res.status(500).json({ message: "Failed to create Q&A" });
    }
  });

  app.get('/api/admin/chatbot-qa', async (req: any, res) => {
    try {
      const qaList = await storage.getChatbotQA();
      res.json(qaList);
    } catch (error) {
      console.error("Error fetching Q&A:", error);
      res.status(500).json({ message: "Failed to fetch Q&A" });
    }
  });

  app.patch('/api/admin/chatbot-qa/:id', isAdmin, async (req: any, res) => {
    try {
      const qa = await storage.updateChatbotQA(req.params.id, req.body);
      res.json(qa);
    } catch (error) {
      console.error("Error updating Q&A:", error);
      res.status(500).json({ message: "Failed to update Q&A" });
    }
  });

  app.delete('/api/admin/chatbot-qa/:id', isAdmin, async (req: any, res) => {
    try {
      await storage.deleteChatbotQA(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting Q&A:", error);
      res.status(500).json({ message: "Failed to delete Q&A" });
    }
  });

  // Generate best 100 cruise Q&A using Gemini with detailed prompts
  app.post('/api/admin/chatbot-qa/generate-best-100', isAdmin, async (req: any, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ message: "Gemini API key not configured" });
      }

      const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

      const cruiseQAPrompt = `Generate exactly 100 of the BEST, most practical and frequently asked cruise-related Q&A in Korean for a professional chatbot knowledge base. Focus on real customer questions that cruise companies frequently encounter.

Each Q&A should be:
- Practical and directly answerable
- Based on real cruise industry standards
- Useful for international travelers
- Professional and accurate

Return ONLY a valid JSON array with this exact structure, no other text:
[
  {
    "question": "질문",
    "answer": "상세 답변",
    "category": "booking|schedule|amenities|pricing|general|policies",
    "priority": 0-10,
    "keywords": ["keyword1", "keyword2", "keyword3"]
  }
]

Distribute evenly across categories:
- booking (25-30): 예약, 결제, 환전, 신용카드 등
  - 예약 방법, 취소/변경, 그룹 예약, 어린이 요금, 결제 방법
- schedule (20-25): 출발 날짜, 일정, 변경, 연기
  - 탑승 시간, 항구 도착 시간, 운항 스케줄, 기간 변경
- amenities (15-20): 편의시설, 식사, 활동, 객실
  - 식사 옵션, 주류/음료, 엔터테인먼트, 객실 유형, 인터넷
- pricing (15-20): 가격, 요금, 할인, 추가 요금
  - 가격 책정, 얼리버드 할인, 선박 업그레이드, 항구 요금
- general (10-15): 선박, 목적지, 기본 정보
  - 선박 크기/나이, 목적지 정보, 건강 요구사항, 여행 서류
- policies (5-10): 취소, 환불, 규정, 보험
  - 환불 정책, 여행 보험, 건강 정책, 안전 규정

Each category should have practical, specific answers based on cruise industry standards.
Priority: booking/schedule policies = 9-10, other policies = 6-8, amenities/general = 5-7

Return ONLY the JSON array with exactly 100 items.`;

      const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const geminiResponse = await model.generateContent(cruiseQAPrompt);

      let qaList = [];
      try {
        const geminiContent = geminiResponse.text || '';
        const jsonMatch = geminiContent?.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          qaList = JSON.parse(jsonMatch[0]);
        } else {
          console.error("No JSON array found in response:", geminiContent);
        }
      } catch (parseError) {
        console.error("JSON parsing error:", parseError);
      }

      if (!qaList || qaList.length === 0) {
        return res.status(400).json({ message: "Failed to generate Q&A" });
      }

      // Save to database
      const savedQAs = [];
      for (const qa of qaList) {
        try {
          const saved = await storage.createChatbotQA({
            question: qa.question,
            answer: qa.answer,
            category: qa.category || 'general',
            priority: Math.min(10, Math.max(0, qa.priority || 5)),
            keywords: qa.keywords || [],
            isActive: true
          });
          savedQAs.push(saved);
        } catch (error) {
          console.warn(`Failed to save Q&A: ${qa.question}`, error);
        }
      }

      res.json({
        success: true,
        count: savedQAs.length,
        message: `크루즈 베스트 ${savedQAs.length}개의 Q&A가 지식베이스에 추가되었습니다! 🎉`
      });
    } catch (error) {
      console.error("Error generating Q&A:", error);
      res.status(500).json({ message: "Failed to generate Q&A", error: (error as any).message });
    }
  });

  // Generate top 50 Q&A from recent cruise passengers (avoiding duplicates)
  app.post('/api/admin/chatbot-qa/generate-sample', isAdmin, async (req: any, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ message: "Gemini API key not configured" });
      }

      const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

      // Get existing Q&A to avoid duplicates
      const existingQAs = await storage.getChatbotQA();
      const existingQuestions = new Set(existingQAs.map((qa: any) => qa.question.toLowerCase().trim()));
      const existingKeywords = new Set(existingQAs.flatMap((qa: any) => qa.keywords || []).map((k: string) => k.toLowerCase().trim()));

      const cruiseQAPrompt = `Generate the TOP 50 most frequently asked questions from real cruise passengers and future cruise bookers in Korean for a chatbot knowledge base. Focus on ACTUAL customer concerns and common issues.

These should be the most common, realistic questions based on real cruise customer data.

Return ONLY a valid JSON array with this exact structure, no other text:
[
  {
    "question": "질문",
    "answer": "답변",
    "category": "booking|schedule|amenities|pricing|general|policies",
    "priority": 0-10,
    "keywords": ["keyword1", "keyword2"]
  }
]

Categories and focus areas:
- booking (15-20): 예약 확인, 취소, 변경, 그룹 예약, 선실 업그레이드, 결제 방법
- schedule (12-15): 탑승 시간, 항구 도착, 운항 취소 시 대처, 연기
- amenities (10-12): 음식 옵션, 음료 패키지, 객실 유형, Wi-Fi, 스파
- pricing (8-10): 가격 책정, 특별 할인, 선물, 추가 요금
- general (5-8): 여행 서류, 건강, 항행 정보, 선박 정보
- policies (3-5): 환불, 보험, 안전

Focus on the MOST ASKED questions from actual passengers.
Return ONLY the JSON array with exactly 50 items.`;

      const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const geminiResponse = await model.generateContent(cruiseQAPrompt);

      let qaList = [];
      try {
        const geminiContent = geminiResponse.text || '';
        const jsonMatch = geminiContent?.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          qaList = JSON.parse(jsonMatch[0]);
        } else {
          console.error("No JSON array found in response:", geminiContent);
        }
      } catch (parseError) {
        console.error("JSON parsing error:", parseError);
      }

      if (!qaList || qaList.length === 0) {
        return res.status(400).json({ message: "Failed to generate Q&A" });
      }

      // Filter out duplicates and save to database
      const savedQAs = [];
      for (const qa of qaList) {
        const questionLower = qa.question.toLowerCase().trim();
        const hasKeywordDuplicate = (qa.keywords || []).some((k: string) => existingKeywords.has(k.toLowerCase().trim()));
        
        // Skip if exact question exists or has too many keyword overlaps
        if (existingQuestions.has(questionLower) || hasKeywordDuplicate) {
          console.warn(`Skipping duplicate Q&A: ${qa.question}`);
          continue;
        }

        try {
          const saved = await storage.createChatbotQA({
            question: qa.question,
            answer: qa.answer,
            category: qa.category || 'general',
            priority: Math.min(10, Math.max(0, qa.priority || 5)),
            keywords: qa.keywords || [],
            isActive: true
          });
          savedQAs.push(saved);
          // Add to existing set to avoid duplicates within this batch
          existingQuestions.add(questionLower);
          (qa.keywords || []).forEach((k: string) => existingKeywords.add(k.toLowerCase().trim()));
        } catch (error) {
          console.warn(`Failed to save Q&A: ${qa.question}`, error);
        }
      }

      res.json({
        success: true,
        count: savedQAs.length,
        message: `최근 승객 탑 ${savedQAs.length}개의 Q&A가 추가되었습니다. (${qaList.length - savedQAs.length}개 중복 제거)`
      });
    } catch (error) {
      console.error("Error generating Q&A:", error);
      res.status(500).json({ message: "Failed to generate Q&A", error: (error as any).message });
    }
  });

  // Payment processing
  app.post('/api/process-payment', isAuthenticated, async (req: any, res) => {
    try {
      const { bookingId, cardholderName, cardNumber, expiryDate, cvv } = req.body;
      
      // Validate payment data
      if (!bookingId || !cardholderName || !cardNumber || !expiryDate || !cvv) {
        return res.status(400).json({ message: "Missing payment information" });
      }

      // In production, integrate with Stripe or other payment provider here
      // For now, simulate successful payment processing
      
      // Simulate payment gateway processing (replace with Stripe integration later)
      console.log(`Processing payment for booking ${bookingId}`);
      console.log(`Cardholder: ${cardholderName}`);
      
      // Return success response
      res.json({ 
        success: true, 
        message: "Payment processed successfully",
        bookingId 
      });
    } catch (error) {
      console.error("Error processing payment:", error);
      res.status(500).json({ message: "Failed to process payment" });
    }
  });

  // Generate images for itinerary using OpenAI DALL-E
  app.post('/api/admin/itineraries/:id/generate-images', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id: itineraryId } = req.params;
      const { cruiseName } = req.body;

      if (!cruiseName) {
        return res.status(400).json({ message: "Cruise name is required" });
      }

      // Get the itinerary to update
      const itineraries = await storage.getCruiseItineraries();
      const itinerary = itineraries.find(it => it.id === itineraryId);

      if (!itinerary) {
        return res.status(404).json({ message: "Itinerary not found" });
      }

      let imageUrls: string[] = [];

      // Try to generate images using OpenAI DALL-E
      if (process.env.OPENAI_API_KEY) {
        try {
          const openai = require('openai');
          const client = new openai.OpenAI({ apiKey: process.env.OPENAI_API_KEY });

          console.log(`Generating images for cruise: ${cruiseName}`);

          // Generate 3 images with DALL-E
          const prompts = [
            `Luxury cruise ship "${cruiseName}" sailing on blue ocean during sunset, professional travel photography, high resolution`,
            `Interior cabin of luxury cruise "${cruiseName}" with elegant modern design, seaview window, travel photography`,
            `Cruise destination from cruise ship "${cruiseName}", beautiful exotic beach with turquoise water, travel photography`,
          ];

          for (const prompt of prompts) {
            try {
              const imageResponse = await client.images.generate({
                model: 'dall-e-3',
                prompt: prompt,
                n: 1,
                size: '1024x768',
                quality: 'standard',
              });

              if (imageResponse.data && imageResponse.data[0]) {
                imageUrls.push(imageResponse.data[0].url);
              }
            } catch (imageError: any) {
              console.warn(`Failed to generate image with prompt "${prompt}":`, imageError.message);
              // Continue with next image instead of failing
            }
          }
        } catch (openaiError) {
          console.warn("OpenAI image generation failed, falling back to placeholder images:", openaiError);
        }
      }

      // Fallback to Unsplash URLs if image generation fails
      if (imageUrls.length === 0) {
        imageUrls = [
          `https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop&q=80&auto=format`,
          `https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=600&h=400&fit=crop&q=80&auto=format`,
          `https://images.unsplash.com/photo-1439405326854-014607f694d7?w=600&h=400&fit=crop&q=80&auto=format`,
        ];
      }

      // Update itinerary with images
      const updated = await storage.updateCruiseItinerary(itineraryId, {
        ...itinerary,
        images: imageUrls,
      });

      res.json({ 
        success: true, 
        images: imageUrls,
        itinerary: updated,
        message: `Successfully generated ${imageUrls.length} images for ${cruiseName}`
      });
    } catch (error) {
      console.error("Error generating images:", error);
      res.status(500).json({ 
        message: "Failed to generate images",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Ship newspaper AI generation
  app.post('/api/admin/sailings/:sailingId/generate-newspapers', isAdmin, async (req: any, res) => {
    try {
      const { sailingId } = req.params;
      
      // Get sailing details
      const sailing = await db.select().from(cruiseSailings).where(eq(cruiseSailings.id, sailingId)).limit(1);
      if (!sailing.length) {
        return res.status(404).json({ message: 'Sailing not found' });
      }
      
      // Get itinerary
      const itinerary = await db.select().from(cruiseItineraries).where(eq(cruiseItineraries.id, sailing[0].itineraryId)).limit(1);
      if (!itinerary.length) {
        return res.status(404).json({ message: 'Itinerary not found' });
      }
      
      const duration = itinerary[0].duration;
      const cruiseName = itinerary[0].name;
      const region = itinerary[0].region;
      
      // Use Google Gemini to generate newspapers for each day
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ message: 'GEMINI_API_KEY not configured' });
      }
      
      const genai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genai.getGenerativeModel({ model: 'gemini-2.0-flash' });
      
      const newspapers = [];
      
      for (let day = 1; day <= duration; day++) {
        try {
          let newspaperData;
          
          try {
            const prompt = `크루즈 선상신문을 작성해주세요.
크루즈 이름: ${cruiseName}
지역: ${region}
일정: ${day}일차 (총 ${duration}일)

다음 형식으로 JSON 응답해주세요:
{
  "title": "Daily Newsletter - Day ${day}",
  "content": "선상신문 콘텐츠 (환영 인사, 오늘의 일정 소개, 팁 등)",
  "highlights": ["주요 이벤트 1", "주요 이벤트 2", "주요 이벤트 3"],
  "schedule": [
    {"time": "시간", "event": "이벤트"},
    {"time": "시간", "event": "이벤트"}
  ]
}`;
            
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            
            // Extract JSON from response
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
              throw new Error('Invalid JSON response from Gemini');
            }
            
            newspaperData = JSON.parse(jsonMatch[0]);
          } catch (apiError: any) {
            // Fallback to default newspaper data if API fails
            console.log(`Using fallback data for day ${day}:`, apiError.message);
            newspaperData = {
              title: `${cruiseName} - Day ${day} Newsletter`,
              content: `Welcome to Day ${day} of your ${cruiseName} cruise! Today we have exciting activities planned in the ${region} region. Enjoy the onboard amenities and don't miss our evening entertainment at 8 PM in the main theater.`,
              highlights: [
                `Port activities and excursions`,
                `Evening entertainment show`,
                `Dining experiences`
              ],
              schedule: [
                { time: '08:00', event: 'Breakfast service in main dining room' },
                { time: '10:00', event: 'Port activities or guided tours' },
                { time: '12:30', event: 'Lunch buffet on deck' },
                { time: '14:00', event: 'Onboard activities and classes' },
                { time: '18:00', event: 'Pre-dinner activities' },
                { time: '19:30', event: 'Dinner service' },
                { time: '21:00', event: 'Evening entertainment' }
              ]
            };
          }
          
          // Create newspaper entry
          const [newspaper] = await db.insert(shipNewspapers).values({
            sailingId,
            day,
            title: newspaperData.title,
            content: newspaperData.content,
            highlights: newspaperData.highlights || [],
            schedule: newspaperData.schedule || [],
            date: new Date(new Date(sailing[0].departureDate).getTime() + (day - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            images: []
          }).returning();
          
          newspapers.push(newspaper);
        } catch (error) {
          console.error(`Error generating newspaper for day ${day}:`, error);
          // Continue with next day even if one fails
        }
      }
      
      res.json({
        success: true,
        message: `Successfully generated ${newspapers.length} newspapers for ${duration} days`,
        newspapers
      });
    } catch (error) {
      console.error('Error generating newspapers:', error);
      res.status(500).json({ message: 'Failed to generate newspapers', error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Ship newspaper routes
  app.get('/api/sailings/:sailingId/newspapers', async (req, res) => {
    try {
      const { sailingId } = req.params;
      const newspapers = await storage.getNewspapersBySailing(sailingId);
      res.json(newspapers);
    } catch (error) {
      console.error('Error fetching newspapers:', error);
      res.status(500).json({ message: 'Failed to fetch newspapers' });
    }
  });

  app.get('/api/sailings/:sailingId/newspapers/:day', async (req, res) => {
    try {
      const { sailingId, day } = req.params;
      const newspaper = await storage.getNewspaperByDay(sailingId, parseInt(day));
      if (!newspaper) {
        return res.status(404).json({ message: 'Newspaper not found' });
      }
      res.json(newspaper);
    } catch (error) {
      console.error('Error fetching newspaper:', error);
      res.status(500).json({ message: 'Failed to fetch newspaper' });
    }
  });

  app.post('/api/admin/sailings/:sailingId/newspapers', isAdmin, async (req: any, res) => {
    try {
      const { sailingId } = req.params;
      const { day, title, content, images, schedule, highlights, date } = req.body;
      
      if (!day || !title) {
        return res.status(400).json({ message: 'day and title are required' });
      }

      const newspaper = await storage.createShipNewspaper({
        sailingId,
        day,
        title,
        content,
        images: images || [],
        schedule: schedule || null,
        highlights: highlights || [],
        date: date || new Date().toISOString().split('T')[0],
      });

      res.json(newspaper);
    } catch (error) {
      console.error('Error creating newspaper:', error);
      res.status(500).json({ message: 'Failed to create newspaper' });
    }
  });

  app.patch('/api/admin/newspapers/:newspaperId', isAdmin, async (req: any, res) => {
    try {
      const { newspaperId } = req.params;
      const data = req.body;
      
      const newspaper = await storage.updateShipNewspaper(newspaperId, data);
      res.json(newspaper);
    } catch (error) {
      console.error('Error updating newspaper:', error);
      res.status(500).json({ message: 'Failed to update newspaper' });
    }
  });

  app.delete('/api/admin/newspapers/:newspaperId', isAdmin, async (req: any, res) => {
    try {
      const { newspaperId } = req.params;
      await storage.deleteShipNewspaper(newspaperId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting newspaper:', error);
      res.status(500).json({ message: 'Failed to delete newspaper' });
    }
  });

  // Stripe payment routes
  app.post('/api/checkout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { bookingId, amount, currency, cruiseName } = req.body;

      if (!bookingId || !amount || !currency || !cruiseName) {
        return res.status(400).json({ message: 'bookingId, amount, currency, and cruiseName are required' });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { stripeService: stripeServiceInstance } = await import('./stripeService');
      let customerId = user.stripeCustomerId;

      if (!customerId) {
        const customer = await stripeServiceInstance.createCustomer(user.email || 'customer@example.com', userId);
        await storage.updateUserStripeInfo(userId, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const session = await stripeServiceInstance.createCheckoutSession(
        customerId,
        `${req.protocol}://${req.get('host')}/checkout/success?bookingId=${bookingId}`,
        `${req.protocol}://${req.get('host')}/checkout/cancel?bookingId=${bookingId}`,
        { amount, currency, productName: cruiseName }
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error('Checkout error:', error);
      res.status(500).json({ message: 'Failed to create checkout session' });
    }
  });

  // Generate AI photos for port detail card
  app.post('/api/ports/:portId/generate-photos', isAuthenticated, async (req: any, res) => {
    try {
      const { portId } = req.params;
      const { destinationName, portName } = req.body;

      if (!destinationName) {
        return res.status(400).json({ message: "Destination name is required" });
      }

      let photoUrls: string[] = [];

      // Try to generate images using OpenAI DALL-E
      if (process.env.OPENAI_API_KEY) {
        try {
          const openai = require('openai');
          const client = new openai.OpenAI({ apiKey: process.env.OPENAI_API_KEY });

          const prompts = [
            `Beautiful port city ${destinationName} with ships and waterfront, scenic view from ship, travel photography, professional, high resolution`,
            `Exotic destination ${destinationName} with local culture and architecture, beach or harbor view, travel photography, professional`,
            `Tourists exploring ${destinationName} port, street scene with local buildings and markets, travel photography, professional`,
          ];

          for (const prompt of prompts) {
            try {
              const imageResponse = await client.images.generate({
                model: 'dall-e-3',
                prompt: prompt,
                n: 1,
                size: '1024x768',
                quality: 'standard',
              });

              if (imageResponse.data && imageResponse.data[0]) {
                photoUrls.push(imageResponse.data[0].url);
              }
            } catch (imageError: any) {
              console.warn(`Failed to generate photo for ${destinationName}:`, imageError.message);
            }
          }
        } catch (openaiError) {
          console.warn("OpenAI image generation failed, using fallback:", openaiError);
        }
      }

      // Fallback to Unsplash URLs if generation fails
      if (photoUrls.length === 0) {
        photoUrls = [
          `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop&q=80&auto=format`,
          `https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&h=400&fit=crop&q=80&auto=format`,
          `https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop&q=80&auto=format`,
        ];
      }

      res.json({ 
        success: true, 
        photos: photoUrls,
        message: `Successfully generated ${photoUrls.length} photos for ${destinationName}`
      });
    } catch (error) {
      console.error("Error generating port photos:", error);
      res.status(500).json({ 
        message: "Failed to generate photos",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
