import React from "react";
import Hero from "../components/Hero";
import CategorySection from "../components/CategorySection";
import FeaturedVenues from "../components/FeaturedVenues";
import AiPlanner from "../components/AiPlanner";
import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <Hero />
      <CategorySection />
      <FeaturedVenues />
      <AiPlanner />
      <WhyChooseUs />
      <Testimonials />
      <Footer />
    </>
  );
}

export default Home;
