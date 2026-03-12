import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "react-router";
import { 
  Droplets, 
  Leaf, 
  Brain, 
  ChevronDown,
  Facebook,
  Twitter,
  Instagram,
  Menu
} from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import VoiceChatbot from "@/components/VoiceChatbot";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleExploreGuest = () => {
    navigate("/dashboard");
  };

  const handleSignIn = () => {
    navigate("/auth");
  };

  const languageOptions = [
    { code: 'en' as const, label: t('lang.english'), flag: '🇬🇧' },
    { code: 'hi' as const, label: t('lang.hindi'), flag: '🇮🇳' },
    { code: 'pa' as const, label: t('lang.punjabi'), flag: '🇮🇳' },
  ];

  const currentLanguageLabel = languageOptions.find(l => l.code === language)?.label || t('lang.english');

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-50">
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 bg-white border-b border-green-200 shadow-sm"
      >
        <div className="container mx-auto px-4">
          {/* Top Bar */}
          <div className="flex items-center justify-between py-4">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
              <div className="relative">
                <Leaf className="h-10 w-10 text-green-600" fill="currentColor" />
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-amber-500 rounded-full" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  <span className="text-green-700">{t('header.title').slice(0, 4)}</span>
                  <span className="text-amber-600">{t('header.title').slice(4)}</span>
                </h1>
                <p className="text-xs text-gray-600 leading-tight max-w-[250px]">
                  {t('header.subtitle')}
                </p>
              </div>
            </div>

            {/* Right Side - Desktop */}
            <div className="hidden md:flex items-center gap-4">
              {/* Language Selector - Larger and More Prominent */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="gap-3 px-6 py-6 text-lg font-semibold border-2 border-green-600 text-green-700 hover:bg-green-50 hover:border-green-700 shadow-md"
                  >
                    🌐 {currentLanguageLabel} <ChevronDown className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {languageOptions.map((lang) => (
                    <DropdownMenuItem 
                      key={lang.code}
                      onClick={() => setLanguage(lang.code)}
                      className="text-base py-3 cursor-pointer"
                    >
                      {lang.flag} {lang.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {!isAuthenticated && (
                <>
                  <Button variant="outline" onClick={handleSignIn}>
                    {t('header.signIn')}
                  </Button>
                  <Button onClick={handleSignIn} className="bg-green-600 hover:bg-green-700">
                    {t('header.guestLogin')}
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="outline"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation Bar */}
          <nav className="hidden md:flex items-center gap-8 py-3 border-t border-green-100">
            <a href="#home" className="text-sm font-medium text-green-700 hover:text-green-900 transition-colors">
              {t('header.home')}
            </a>
            <a href="#about" className="text-sm font-medium text-gray-700 hover:text-green-700 transition-colors">
              {t('header.about')}
            </a>
            <a href="#features" className="text-sm font-medium text-gray-700 hover:text-green-700 transition-colors">
              {t('header.features')}
            </a>
            <a href="#schemes" className="text-sm font-medium text-gray-700 hover:text-green-700 transition-colors">
              {t('header.schemes')}
            </a>
            <a href="#contact" className="text-sm font-medium text-gray-700 hover:text-green-700 transition-colors">
              {t('header.contact')}
            </a>
          </nav>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="md:hidden py-4 border-t border-green-100"
            >
              <div className="flex flex-col gap-3">
                <a href="#home" className="text-sm font-medium text-green-700 py-2">{t('header.home')}</a>
                <a href="#about" className="text-sm font-medium text-gray-700 py-2">{t('header.about')}</a>
                <a href="#features" className="text-sm font-medium text-gray-700 py-2">{t('header.features')}</a>
                <a href="#schemes" className="text-sm font-medium text-gray-700 py-2">{t('header.schemes')}</a>
                <a href="#contact" className="text-sm font-medium text-gray-700 py-2">{t('header.contact')}</a>
                <div className="flex flex-col gap-2 pt-2 border-t">
                  {/* Language Selector - Mobile */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="lg" 
                        className="gap-2 w-full text-base font-semibold border-2 border-green-600 text-green-700 py-6"
                      >
                        🌐 {currentLanguageLabel} <ChevronDown className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      {languageOptions.map((lang) => (
                        <DropdownMenuItem 
                          key={lang.code}
                          onClick={() => setLanguage(lang.code)}
                          className="text-base py-3 cursor-pointer"
                        >
                          {lang.flag} {lang.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {!isAuthenticated && (
                    <>
                      <Button variant="outline" onClick={handleSignIn} className="w-full">{t('header.signIn')}</Button>
                      <Button onClick={handleSignIn} className="bg-green-600 hover:bg-green-700 w-full">{t('header.guestLogin')}</Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1600')] bg-cover bg-center opacity-10" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-green-800 mb-6 leading-tight">
              {t('hero.tagline')}
            </h2>
            <p className="text-lg md:text-xl text-gray-700 mb-10 max-w-2xl mx-auto">
              {t('hero.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button
                size="lg"
                onClick={handleExploreGuest}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                {t('hero.exploreGuest')}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleSignIn}
                className="border-2 border-green-600 text-green-700 hover:bg-green-600 hover:text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                {t('hero.signInDashboard')}
              </Button>
            </div>
            {/* Animated Scroll Cue */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
              className="flex flex-col items-center gap-2 text-green-700 mt-8"
            >
              <span className="text-sm font-medium">↓ {t('features.scrollCue')}</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h3 className="text-3xl md:text-4xl font-bold text-green-800 mb-4">
              {t('features.title')}
            </h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t('features.subtitle')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6">
                    <Droplets className="h-8 w-8 text-blue-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">
                    {t('features.irrigation.title')}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {t('features.irrigation.description')}
                  </p>
                  <div className="inline-block bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-medium">
                    {t('features.irrigation.badge')}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
                    <Leaf className="h-8 w-8 text-green-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">
                    {t('features.health.title')}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {t('features.health.description')}
                  </p>
                  <div className="inline-block bg-amber-100 text-amber-700 px-4 py-1 rounded-full text-sm font-medium">
                    {t('features.health.badge')}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card className="border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-6">
                    <Brain className="h-8 w-8 text-amber-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">
                    {t('features.advisory.title')}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {t('features.advisory.description')}
                  </p>
                  <div className="inline-block bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-sm font-medium">
                    {t('features.advisory.badge')}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Row 2 - New Features */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-6">
                    <span className="text-4xl">🏛️</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">
                    {t('features.schemes.title')}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {t('features.schemes.description')}
                  </p>
                  <div className="inline-block bg-purple-100 text-purple-700 px-4 py-1 rounded-full text-sm font-medium">
                    {t('features.schemes.badge')}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Card className="border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-100 rounded-full mb-6">
                    <span className="text-4xl">🌱</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">
                    {t('features.diversification.title')}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {t('features.diversification.description')}
                  </p>
                  <div className="inline-block bg-teal-100 text-teal-700 px-4 py-1 rounded-full text-sm font-medium">
                    {t('features.diversification.badge')}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <Card className="border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-6">
                    <span className="text-4xl">📢</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">
                    {t('features.multilingual.title')}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {t('features.multilingual.description')}
                  </p>
                  <div className="inline-block bg-orange-100 text-orange-700 px-4 py-1 rounded-full text-sm font-medium">
                    {t('features.multilingual.badge')}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gradient-to-br from-green-50 to-amber-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h3 className="text-3xl md:text-4xl font-bold text-green-800 mb-6">
                {t('about.title')}
              </h3>
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                {t('about.description1')}
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                {t('about.description2')}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Schemes Section */}
      <section id="schemes" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h3 className="text-3xl md:text-4xl font-bold text-green-800 mb-4">
              {t('schemes.title')}
            </h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t('schemes.subtitle')}
            </p>
          </motion.div>

          <div className="max-w-3xl mx-auto">
            <Card className="border-2 border-green-100">
              <CardContent className="p-8">
                <p className="text-center text-gray-600">
                  {t('schemes.description')}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gradient-to-br from-green-50 to-amber-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto"
          >
            <h3 className="text-3xl md:text-4xl font-bold text-green-800 mb-6">
              {t('contact.title')}
            </h3>
            <p className="text-lg text-gray-700 mb-8">
              {t('contact.description')}
            </p>
            <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg rounded-xl">
              {t('contact.button')}
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-green-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <p className="text-lg mb-4 flex items-center justify-center gap-2">
              <span className="inline-block w-2 h-2 bg-amber-400 rounded-full" />
              {t('footer.collaboration')}
              <span className="inline-block w-2 h-2 bg-amber-400 rounded-full" />
            </p>
            <div className="flex justify-center gap-6 mb-6">
              <a href="#" className="hover:text-amber-400 transition-colors">
                <Twitter className="h-6 w-6" />
              </a>
              <a href="#" className="hover:text-amber-400 transition-colors">
                <Facebook className="h-6 w-6" />
              </a>
              <a href="#" className="hover:text-amber-400 transition-colors">
                <Instagram className="h-6 w-6" />
              </a>
            </div>
          </div>
          <div className="text-center text-sm text-green-200 border-t border-green-700 pt-6">
            <p>{t('footer.copyright')}</p>
          </div>
        </div>
      </footer>

      {/* Voice Chatbot */}
      <VoiceChatbot onNavigate={(section) => {
        // Navigate to dashboard with the specific section
        navigate(`/dashboard?section=${section}`);
      }} />
    </div>
  );
}