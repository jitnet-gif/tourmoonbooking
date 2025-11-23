import { Moon, Facebook, Instagram, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground py-12" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <Moon className="text-primary text-sm" />
              </div>
              <span className="text-xl font-bold" data-testid="text-footer-brand">
                크루즈마켓 (CruiseMarket)
              </span>
            </div>
            <p className="text-primary-foreground/80 mb-4" data-testid="text-footer-tagline">
              크루즈마켓과 함께 세상을 항해하세요
            </p>
            <p className="text-sm text-primary-foreground/60" data-testid="text-footer-description">
              럭셔리 크루즈선을 타고 세상의 가장 아름다운 목적지를 경험해보세요.
            </p>
          </div>
          
          {/* Services */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-services-title">서비스</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>
                <a 
                  href="/search?cruiseType=Ocean" 
                  className="hover:text-white transition-colors"
                  data-testid="link-ocean-cruises"
                >
                  오션 크루즈
                </a>
              </li>
              <li>
                <a 
                  href="/search?cruiseType=River" 
                  className="hover:text-white transition-colors"
                  data-testid="link-river-cruises"
                >
                  리버 크루즈
                </a>
              </li>
              <li>
                <a 
                  href="/search?isSpecialOffer=true" 
                  className="hover:text-white transition-colors"
                  data-testid="link-special-offers"
                >
                  특가 상품
                </a>
              </li>
              <li>
                <a 
                  href="/group-bookings" 
                  className="hover:text-white transition-colors"
                  data-testid="link-group-bookings"
                >
                  단체 예약
                </a>
              </li>
            </ul>
          </div>
          
          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-support-title">고객지원</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>
                <a 
                  href="/bookings" 
                  className="hover:text-white transition-colors"
                  data-testid="link-my-bookings"
                >
                  내 예약
                </a>
              </li>
              <li>
                <a 
                  href="/support" 
                  className="hover:text-white transition-colors"
                  data-testid="link-customer-service"
                >
                  고객 서비스
                </a>
              </li>
              <li>
                <a 
                  href="/faq" 
                  className="hover:text-white transition-colors"
                  data-testid="link-faq"
                >
                  자주 묻는 질문
                </a>
              </li>
              <li>
                <a 
                  href="/contact" 
                  className="hover:text-white transition-colors"
                  data-testid="link-contact-us"
                >
                  문의하기
                </a>
              </li>
            </ul>
          </div>
          
          {/* Social Media */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-follow-us-title">팔로우</h4>
            <div className="flex space-x-4">
              <a 
                href="https://facebook.com" 
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                data-testid="link-facebook"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a 
                href="https://instagram.com" 
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                data-testid="link-instagram"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a 
                href="https://twitter.com" 
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                data-testid="link-twitter"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm text-primary-foreground/60">
          <p data-testid="text-copyright">
            &copy; 2025 투어문 (TourMoon). All rights reserved. | 
            <a href="/privacy" className="hover:text-primary-foreground/80 ml-1">Privacy Policy</a> | 
            <a href="/terms" className="hover:text-primary-foreground/80 ml-1">Terms of Service</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
