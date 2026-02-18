// News Feed Configuration
const NEWS_UPDATE_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Static news data
const carNews = [
    {
        title: "Hyundai IONIQ 5 and All-new SANTA FE Win at the Autotrader Drivers' Choice Awards 2025",
        description: "Hyundai secures a double victory: IONIQ 5 named Best Car for City Drivers and the All-new SANTA FE recognized as Best 7-Seater, based on feedback from over 225,000 UK car owners.",
        urlToImage: "https://www.hyundai.com/content/dam/hyundai/ww/en/images/news/2025/06/ioniq5-santafe-awards.jpg",
        url: "https://www.hyundai.com/worldwide/en/newsroom/detail/hyundai-ioniq-5-and-all-new-santa-fe-win-at-the-autotrader-drivers%25E2%2580%2599-choice-awards-2025-0000000971",
        publishedAt: "2025-06-23"
    },
    {
        title: "Toyota Unveils New Hydrogen-Powered Car in Japan",
        description: "Toyota launches its latest hydrogen-powered vehicle, aiming to lead the Asian market in sustainable mobility.",
        urlToImage: "https://global.toyota/pages/news/images/2025/06/23/001.jpg",
        url: "https://global.toyota/en/newsroom/corporate/42345678.html",
        publishedAt: "2025-06-23"
    },
    {
        title: "Renault Announces Electric Megane for European Market",
        description: "Renault introduces the new Megane E-Tech Electric, targeting European customers with advanced EV technology.",
        urlToImage: "https://www.renaultgroup.com/wp-content/uploads/2025/06/megane-e-tech.jpg",
        url: "https://media.renaultgroup.com/news/renault-megane-e-tech-electric-2025/",
        publishedAt: "2025-06-23"
    },
    {
        title: "Tesla Launches Long-Awaited Robotaxi Service in Austin",
        description: "Tesla rolls out its first paid robotaxi rides in Austin, Texas, with Model Y vehicles operating driverless in a limited area. The service is priced at $4.20 per trip and features a safety monitor in the front seat.",
        urlToImage: "https://s.yimg.com/ny/api/res/1.2/tesla-robotaxi-june23.jpg",
        url: "https://finance.yahoo.com/news/tesla-starts-long-awaited-robotaxi-003252048.html",
        publishedAt: "2025-06-23"
    },
    {
        title: "Texas Moves to Regulate Autonomous Vehicles After Robotaxi Launch",
        description: "Following Tesla's robotaxi debut, Texas lawmakers introduce new regulations for autonomous vehicle operators, requiring permits and safety protocols.",
        urlToImage: "https://images.hindustantimes.com/img/2025/06/23/tesla-robotaxi-texas.jpg",
        url: "https://www.hindustantimes.com/world-news/us-news/elon-musk-launches-tesla-robotaxi-in-austin-heres-how-rides-are-priced-101750623443599.html",
        publishedAt: "2025-06-23"
    },
    {
        title: "Volkswagen ID.4 Crowned 2025 World Car of the Year in Europe",
        description: "Volkswagen's ID.4 electric SUV wins the prestigious World Car of the Year award, highlighting Europe's shift toward electric mobility.",
        urlToImage: "https://www.volkswagen-newsroom.com/en/press-releases/2025-id4-wins-world-car-of-the-year-12345.jpg",
        url: "https://www.volkswagen-newsroom.com/en/press-releases/id4-wins-world-car-of-the-year-2025-12345",
        publishedAt: "2025-06-23"
    },
    {
        title: "Australia's EV Market Grows as BYD Launches Affordable Electric Sedan",
        description: "Chinese automaker BYD introduces a new affordable electric sedan in Australia, accelerating the country's EV adoption.",
        urlToImage: "https://www.drive.com.au/wp-content/uploads/2025/06/byd-electric-sedan-australia.jpg",
        url: "https://www.drive.com.au/news/byd-launches-affordable-ev-sedan-in-australia-2025/",
        publishedAt: "2025-06-23"
    },
    {
        title: "New Aston Martin Vantage GT3 Revealed for 2026 Season",
        description: "Aston Martin unveils their latest GT3 racer with enhanced aerodynamics and improved performance for the upcoming racing season.",
        urlToImage: "https://www.carscoops.com/wp-content/uploads/2025/06/2026-Aston-Martin-Vantage-GT3-1.jpg",
        url: "https://www.carscoops.com/2025/06/aston-martin-vantage-gt3-2026/",
        publishedAt: "2025-06-17"
    },
    {
        title: "Porsche 911 GT3 RS Sets New Production Car Record at Spa",
        description: "Porsche's track-focused supercar demonstrates its dominance at the Belgian Grand Prix circuit.",
        urlToImage: "https://www.carscoops.com/wp-content/uploads/2025/06/2025-Porsche-911-GT3-RS-Spa-1.jpg",
        url: "https://www.carscoops.com/2025/06/porsche-911-gt3-rs-spa-record/",
        publishedAt: "2025-06-16"
    },
    {
        title: "Ferrari Announces New Hybrid Supercar for 2026",
        description: "Ferrari reveals plans for a revolutionary hybrid supercar that will combine electric power with their iconic V12 engine.",
        urlToImage: "https://www.carscoops.com/wp-content/uploads/2025/06/2026-Ferrari-Hybrid-1.jpg",
        url: "https://www.carscoops.com/2025/06/ferrari-hybrid-supercar-2026/",
        publishedAt: "2025-06-15"
    },
    {
        title: "McLaren 750S Makes Dynamic Debut at Geneva Motor Show",
        description: "McLaren's latest supercar makes its world premiere, showcasing improved aerodynamics and enhanced performance.",
        urlToImage: "https://www.carscoops.com/wp-content/uploads/2025/06/2025-McLaren-750S-1.jpg",
        url: "https://www.carscoops.com/2025/06/mclaren-750s-geneva-show/",
        publishedAt: "2025-06-14"
    },
    {
        title: "Lamborghini Reveals New Track-Only Hypercar Concept",
        description: "Lamborghini unveils a radical new track-focused hypercar concept with unprecedented downforce and power figures.",
        urlToImage: "https://www.carscoops.com/wp-content/uploads/2025/06/2025-Lamborghini-Track-1.jpg",
        url: "https://www.carscoops.com/2025/06/lamborghini-track-hypercar/",
        publishedAt: "2025-06-13"
    },
    {
        title: "Bugatti Chiron Successor Spotted Testing in Public",
        description: "The highly anticipated successor to the Bugatti Chiron has been spotted undergoing final testing before its official reveal.",
        urlToImage: "https://www.carscoops.com/wp-content/uploads/2025/06/2025-Bugatti-Chiron-Successor-1.jpg",
        url: "https://www.carscoops.com/2025/06/bugatti-chiron-successor-spy/",
        publishedAt: "2025-06-12"
    }
];

// Function to update the news section
function updateNewsSection() {
    const newsGrid = document.querySelector('.news-grid');
    
    // Clear existing news cards
    newsGrid.innerHTML = '';

    // Add news cards
    carNews.forEach(article => {
        const newsCard = document.createElement('article');
        newsCard.className = 'news-card';
        newsCard.innerHTML = `
            <img src="${article.urlToImage}" alt="${article.title}">
            <div class="news-info">
                <h3>${article.title}</h3>
                <p>${article.description}</p>
                <span class="date">${new Date(article.publishedAt).toLocaleDateString()}</span>
                <a href="${article.url}" target="_blank" class="read-more" data-en="Read More" data-mk="Прочитај повеќе">Read More</a>
            </div>
        `;
        newsGrid.appendChild(newsCard);
    });
}

// Initialize news feed
document.addEventListener('DOMContentLoaded', () => {
    updateNewsSection();
    // Update news every 24 hours
    setInterval(updateNewsSection, NEWS_UPDATE_INTERVAL);
}); 