CMS_COLLECTION = "site_content"
CMS_DOC_ID = "main"

DEFAULT_CMS_DOC = {
    "_id": "main",
    "config": {
        "companyName": "HariKrushn DigiVerse LLP",
        "tagline": "Your Vision Turns Into Value",
        "footerDescription": "Your Vision Turns Into Value. Websites, apps, AI automation and performance marketing for brands that want to grow.",
        "phoneDisplay": "+91 88660 05029",
        "phoneTel": "+918866005029",
        "waNumber": "918866005029",
        "logoHeader": "/uploads/settings/logo-header.png",
        "logoFooter": "/uploads/settings/logo-footer.png",
    },
    "hero": {
        "tagline": "Taking on new projects this month",
        "headlineLine1": "Your vision,",
        "headlineLine2Prefix": "turned into",
        "headlineHighlight": "real value",
        "headlineLine3Prefix": "for your",
        "rotationalLines": ["online store", "startup", "brand", "business", "growth"],
        "description": "We’re a team of 70+ developers, designers and marketers. No jargon, no lock-ins — just websites, apps, ads and AI tools that bring in customers.",
    },
    "stats": [
        {"id": "st1", "n": 70, "suffix": "+", "label": "Team members"},
        {"id": "st2", "n": 450, "suffix": "+", "label": "Businesses scaled"},
        {"id": "st3", "n": 300, "suffix": "+", "label": "Crores revenue generated"},
        {"id": "st4", "n": 5, "suffix": "+", "label": "Average ROAS"},
        {"id": "st5", "n": 60, "suffix": "+", "label": "Crores ad spend managed"},
    ],
    "logos": [
        {"id": f"logo-{i+1}", "name": name, "src": f"/uploads/clients/client-{i+1}.svg", "priority": i + 1}
        for i, name in enumerate([
            "Aurelia", "KalaVastra", "VedaPure", "NirmaanTech", "ZaykaFoods",
            "SuryaSolar", "FinEdge", "CraftLoom", "MedCare+", "UrbanNest",
            "SwiftCart", "PulseFit", "AgroVista", "EduSpark", "Luxora",
            "MetroBuild", "FreshBasket", "CloudSync", "StyleAura", "PrimeAuto",
        ])
    ],
    "services": [
        {
            "id": "svc-1", "emoji": "💻", "name": "Website Development",
            "subtitle": "Fast, good-looking websites and web apps that turn visitors into customers.",
            "subServices": [
                {"title": "React.js", "subtitle": "FRONTEND"}, {"title": "Next.js", "subtitle": "FULLSTACK"},
                {"title": "Node.js", "subtitle": "BACKEND"}, {"title": "WordPress", "subtitle": "CMS"},
                {"title": "Shopify", "subtitle": "E-COMMERCE"}, {"title": "Tailwind CSS", "subtitle": "STYLING"},
            ],
        },
        {
            "id": "svc-2", "emoji": "📱", "name": "Mobile App Development",
            "subtitle": "Smooth Android and iOS apps people enjoy using.",
            "subServices": [
                {"title": "Flutter", "subtitle": "CROSS-PLATFORM"}, {"title": "React Native", "subtitle": "CROSS-PLATFORM"},
                {"title": "Kotlin", "subtitle": "ANDROID"}, {"title": "Swift", "subtitle": "IOS"},
                {"title": "Firebase", "subtitle": "BACKEND"}, {"title": "REST APIs", "subtitle": "INTEGRATION"},
            ],
        },
        {
            "id": "svc-3", "emoji": "🛍️", "name": "Custom E-Commerce",
            "subtitle": "Online stores built to sell, not just to look nice.",
            "subServices": [
                {"title": "Shopify", "subtitle": "PLATFORM"}, {"title": "WooCommerce", "subtitle": "PLATFORM"},
                {"title": "Headless", "subtitle": "CUSTOM"}, {"title": "Payments", "subtitle": "CHECKOUT"},
                {"title": "Inventory", "subtitle": "OPERATIONS"}, {"title": "Analytics", "subtitle": "TRACKING"},
            ],
        },
        {
            "id": "svc-4", "emoji": "📣", "name": "Digital Marketing & Ads",
            "subtitle": "Full-funnel marketing focused on leads and sales.",
            "subServices": [
                {"title": "Strategy", "subtitle": "PLANNING"}, {"title": "Content", "subtitle": "CREATIVE"},
                {"title": "WhatsApp & Email", "subtitle": "RETENTION"}, {"title": "CRO", "subtitle": "CONVERSION"},
                {"title": "Analytics", "subtitle": "REPORTING"}, {"title": "Automation", "subtitle": "WORKFLOWS"},
            ],
        },
        {
            "id": "svc-5", "emoji": "🔍", "name": "SEO Services",
            "subtitle": "Rank higher and earn leads without paying per click.",
            "subServices": [
                {"title": "Technical SEO", "subtitle": "SITE HEALTH"}, {"title": "On-Page", "subtitle": "CONTENT"},
                {"title": "Link Building", "subtitle": "AUTHORITY"}, {"title": "Local SEO", "subtitle": "MAPS"},
                {"title": "Keywords", "subtitle": "INTENT"}, {"title": "Reports", "subtitle": "TRACKING"},
            ],
        },
        {
            "id": "svc-6", "emoji": "🤖", "name": "AI Consultancy",
            "subtitle": "Automate repetitive work and find new insights.",
            "subServices": [
                {"title": "Chatbots", "subtitle": "SUPPORT"}, {"title": "Automation", "subtitle": "WORKFLOWS"},
                {"title": "LLM Apps", "subtitle": "GENAI"}, {"title": "Data Pipelines", "subtitle": "ANALYTICS"},
                {"title": "Voice Agents", "subtitle": "CALLS"}, {"title": "Training", "subtitle": "TEAMS"},
            ],
        },
    ],
    "testimonials": [
        {"id": "t1", "name": "Rohan Mehta", "brand": "KalaVastra D2C", "rating": 5, "quote": "HariKrushn DigiVerse rebuilt our Shopify store and Meta funnel. Within 4 months our ROAS jumped from 1.9x to 4.8x with consistent daily orders.", "showOnHome": True},
        {"id": "t2", "name": "Priya Shah", "brand": "VedaPure Organics", "rating": 5, "quote": "Having design, development and ads under one roof saved us months of coordination. Their team actually understands unit economics.", "showOnHome": True},
        {"id": "t3", "name": "Ankit Patel", "brand": "NirmaanTech SaaS", "rating": 5, "quote": "Our B2B lead cost dropped by 42% after they redesigned our landing pages and restructured our Google Search campaigns.", "showOnHome": True},
    ],
    "reels": [
        {"id": "r1", "clientName": "Rohan Mehta", "companyName": "KalaVastra D2C", "youtubeUrl": "https://www.youtube.com/shorts/aqz-KE-bpKQ", "thumbnail": "/uploads/reels/reel-1.svg"},
        {"id": "r2", "clientName": "Priya Shah", "companyName": "VedaPure Organics", "youtubeUrl": "https://www.youtube.com/shorts/aqz-KE-bpKQ", "thumbnail": "/uploads/reels/reel-2.svg"},
        {"id": "r3", "clientName": "Ankit Patel", "companyName": "NirmaanTech SaaS", "youtubeUrl": "https://www.youtube.com/shorts/aqz-KE-bpKQ", "thumbnail": "/uploads/reels/reel-3.svg"},
        {"id": "r4", "clientName": "Neha Joshi", "companyName": "StyleAura Studio", "youtubeUrl": "https://www.youtube.com/shorts/aqz-KE-bpKQ", "thumbnail": "/uploads/reels/reel-4.svg"},
        {"id": "r5", "clientName": "Vikram Desai", "companyName": "SuryaSolar India", "youtubeUrl": "https://www.youtube.com/shorts/aqz-KE-bpKQ", "thumbnail": "/uploads/reels/reel-5.svg"},
    ],
    "blogs": [
        {
            "id": "ai-search-traffic", "category": "SEO", "date": "2026-06-15", "image": "/uploads/blogs/blog-seo.jpg",
            "title": "How AI Search Is Changing Website Traffic (and What to Do About It)",
            "subtitle": "Keeping your brand visible as search engines shift toward AI-generated answers.",
            "keywords": ["AI Search SEO", "Organic Traffic", "Technical SEO", "Schema Markup"],
            "excerpt": "Search results now answer many questions directly. Here is how that affects your clicks, and how to keep your brand visible.",
            "sections": [
                {"heading": "AI answers are reshaping the results page", "body": "Search engines increasingly summarise answers at the top of the page, so fewer people click through for simple questions."},
                {"heading": "Focus on content only you can write", "body": "Original experience, data, case studies and clear expert opinions are harder to replace with a summary."},
            ],
        },
        {
            "id": "digital-marketing-agency-signs", "category": "Digital Marketing", "date": "2026-05-19", "image": "/uploads/blogs/blog-marketing.jpg",
            "title": "5 Signs It’s Time to Hire a Digital Marketing Agency",
            "subtitle": "How to spot wasted ad spend and build a repeatable acquisition system.",
            "keywords": ["Digital Marketing Agency", "ROAS", "Meta Ads", "Google Ads"],
            "excerpt": "Leads are up and down, and ad spend feels wasted? These warning signs show it may be time to bring in experts.",
            "sections": [
                {"heading": "Your lead flow is inconsistent", "body": "That feast-or-famine pattern usually means marketing runs on campaigns, not on a system."},
            ],
        },
        {
            "id": "ai-in-digital-marketing", "category": "AI", "date": "2026-04-15", "image": "/uploads/blogs/blog-ai.jpg",
            "title": "How to Use AI in Digital Marketing to Scale Faster",
            "subtitle": "Practical AI workflows for creative testing, segmentation and reporting.",
            "keywords": ["AI Marketing", "Marketing Automation", "LLM Workflows"],
            "excerpt": "AI can save hours every week and sharpen your campaigns. Here is where to start without losing your brand voice.",
            "sections": [
                {"heading": "Start with repetitive tasks", "body": "Reporting, first drafts, keyword grouping and ad variations are perfect for automation."},
            ],
        },
    ],
    "faqs": [
        {"id": "fq1", "question": "What services does HariKrushn DigiVerse LLP provide?", "answer": "IT consultancy, website and software development, digital marketing, AI automation and business growth strategy — all from one integrated team.", "showOnHome": True, "showInFooter": True},
        {"id": "fq2", "question": "How can I book a consultation?", "answer": "Press any “Book a free call” button or fill the form on the home page or Contact Us page.", "showOnHome": True, "showInFooter": True},
        {"id": "fq3", "question": "Do you provide customized business solutions?", "answer": "Yes. Every solution is tailored to your goals, budget and timeline.", "showOnHome": True, "showInFooter": True},
    ],
    "about": [
        {"id": "ab1", "photo": "/uploads/about/about-founder.jpg", "subtitle": "the people behind it", "title": "Who Is The Founder", "description": ["HariKrushn DigiVerse LLP was founded with one simple belief: every business deserves technology and marketing that actually brings measurable results."]},
        {"id": "ab2", "photo": "/uploads/about/about-team.jpg", "subtitle": "one team, no silos", "title": "Our Integrated Growth Team", "description": ["Developers, UI/UX designers, performance marketers and AI strategists sit together and work as one unified team."]},
        {"id": "ab3", "photo": "/uploads/about/about-office.jpg", "subtitle": "a little about us", "title": "Who Are HariKrushn DigiVerse?", "description": ["We’re a passionate team of digital natives who love building things that work — high-converting websites, mobile apps, AI workflows and ad campaigns."]},
    ],
    "contact": {
        "teamPhoto": "/uploads/team/about-team.jpg",
        "address": "402, DigiVerse Hub, SG Highway, Ahmedabad, Gujarat – 380054",
        "phone": "+91 88660 05029",
        "email": "hello@harikrushndigiverse.com",
        "workingHours": "Mon – Sat, 10:00 AM – 7:00 PM IST",
        "mapLink": "https://maps.google.com/?q=SG+Highway+Ahmedabad+Gujarat",
        "mapLabel": "Ahmedabad, Gujarat · Open in Maps →",
        "socials": [
            {"label": "Instagram", "short": "ig", "url": "https://instagram.com"},
            {"label": "LinkedIn", "short": "in", "url": "https://linkedin.com"},
            {"label": "Facebook", "short": "f", "url": "https://facebook.com"},
            {"label": "YouTube", "short": "▶", "url": "https://youtube.com"},
        ],
    },
    "caseStudies": [
        {
            "id": "cs1",
            "title": "Fashion D2C brand – scaled to ₹4.2 Crores in 12 months at 4.8× ROAS",
            "problems": ["High customer acquisition costs on broad Meta audiences", "No clear funnel strategy"],
            "about": "Ethnic wear D2C brand with an average order value of ₹2,450 across pan-India.",
            "growth": ["Monthly revenue grew from ₹7.5 Lakh to ₹42 Lakh in 12 months", "Generated ₹4.2 Crores in total revenue since onboarding"],
            "metrics": [{"label": "Revenue", "value": "₹4.2 Cr"}, {"label": "ROAS", "value": "4.8×"}, {"label": "Orders", "value": "17,100+"}],
            "chartData": [12, 18, 22, 35, 44, 58, 69, 82, 95],
        },
    ],
}
