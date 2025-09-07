import Header from "@/components/header";
import HeroCarousel from "@/components/hero-carousel";
import FeaturedTrips from "@/components/featured-trips";
import ThemeTravelSection from "@/components/theme-travel-section";
import PopularDestinationsSection from "@/components/popular-destinations-section";
import Footer from "@/components/footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroCarousel />
      
      {/* Promotional Banners */}
      <section className="py-8 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-xl group cursor-pointer">
              <img 
                src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=300" 
                alt="Legend of the Seas" 
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/80 to-transparent flex items-center">
                <div className="text-white p-6">
                  <h3 className="text-2xl font-bold mb-2">심포니 오브 더 시즈</h3>
                  <p className="text-lg opacity-90">동남아시아 크루즈 2025</p>
                  <button className="mt-3 bg-gradient-to-r from-white to-gray-100 text-blue-600 px-6 py-3 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border-2 border-white hover:border-blue-200">
                    지금 예약 →
                  </button>
                </div>
              </div>
            </div>
            
            <div className="relative overflow-hidden rounded-xl group cursor-pointer">
              <img 
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=300" 
                alt="Navigator of the Seas" 
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-orange-600/80 to-transparent flex items-center">
                <div className="text-white p-6">
                  <h3 className="text-2xl font-bold mb-2">MSC 벨리시마</h3>
                  <p className="text-lg opacity-90">지중해 황금 루트</p>
                  <button className="mt-3 bg-gradient-to-r from-white to-gray-100 text-orange-600 px-6 py-3 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border-2 border-white hover:border-orange-200">
                    지금 예약 →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeaturedTrips />
      <ThemeTravelSection />
      <PopularDestinationsSection />
      <Footer />
    </div>
  );
}
