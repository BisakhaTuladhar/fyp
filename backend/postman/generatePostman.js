import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const collection = {
    info: {
        name: "TreTies API",
        description: "Postman collection for TreTies backend with required fields pre-filled",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    item: [],
    variable: [
        { key: "baseUrl", value: "http://localhost:5000/api", type: "string" },
        { key: "token", value: "", type: "string" }
    ]
};

const createRequest = (name, method, urlPath, requiresAuth = true, defaultBody = null) => {
    const item = {
        name,
        request: {
            method,
            header: [],
            url: {
                raw: `{{baseUrl}}${urlPath}`,
                host: ["{{baseUrl}}"],
                path: urlPath.split('/').filter(p => p)
            }
        },
        response: []
    };

    if (requiresAuth) {
        item.request.auth = {
            type: "bearer",
            bearer: [{ key: "token", value: "{{token}}", type: "string" }]
        };
    }
    
    if (defaultBody) {
        if (defaultBody.mode === 'formdata') {
            item.request.body = defaultBody;
        } else {
            item.request.body = {
                mode: "raw",
                raw: JSON.stringify(defaultBody, null, 2),
                options: { raw: { language: "json" } }
            };
        }
    } else if (['POST', 'PUT', 'PATCH'].includes(method)) {
        item.request.body = {
            mode: "raw",
            raw: "{\n  \n}",
            options: { raw: { language: "json" } }
        };
    }

    return item;
};

// --- FOLDERS ---

// Auth
collection.item.push({
    name: "Auth",
    item: [
        createRequest("Register", "POST", "/auth/register", false, {
            name: "John Doe",
            email: "john@example.com",
            password: "password123"
        }),
        createRequest("Login", "POST", "/auth/login", false, {
            email: "john@example.com",
            password: "password123"
        }),
        createRequest("Get Me", "GET", "/auth/me", true),
        createRequest("Forgot Password", "POST", "/auth/forgot-password", false, {
            email: "john@example.com"
        }),
        createRequest("Reset Password", "POST", "/auth/reset-password", false, {
            password: "newpassword123"
        })
    ]
});

// Profiles
collection.item.push({
    name: "Profiles",
    item: [
        createRequest("Get My Profile", "GET", "/profiles/me", true),
        createRequest("Update My Profile", "PUT", "/profiles/me", true, {
            bio: "Hello, I am a traveler!",
            location: "Kathmandu, Nepal",
            languages: ["English", "Nepali"],
            interests: ["Hiking", "Culture"]
        }),
        createRequest("Get Profile By User ID", "GET", "/profiles/:userId", false)
    ]
});

// Guides
collection.item.push({
    name: "Guides",
    item: [
        createRequest("Register as Guide", "POST", "/guides/register", true, {
            bio: "I am an experienced local guide.",
            expertise: ["culture", "history"],
            languages: [
                { language: "English", proficiency: "fluent" },
                { language: "Nepali", proficiency: "native" }
            ],
            location: {
                city: "Kathmandu",
                country: "Nepal",
                coordinates: { type: "Point", coordinates: [85.3240, 27.7172] }
            },
            availability: [
                { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" }
            ],
            pricing: { hourlyRate: 20, currency: "USD", minimumHours: 2 }
        }),
        createRequest("Get My Guide Profile", "GET", "/guides/me", true),
        createRequest("Update My Guide Profile", "PUT", "/guides/me", true, {
            bio: "Updated bio goes here."
        }),
        createRequest("Search Guides", "GET", "/guides?city=Kathmandu&expertise=culture", true),
        createRequest("Get Guide By Id", "GET", "/guides/:id", true)
    ]
});

// Bookings
collection.item.push({
    name: "Bookings",
    item: [
        createRequest("Create Booking", "POST", "/bookings", true, {
            guideId: "REPLACE_WITH_GUIDE_USER_ID",
            guideProfileId: "REPLACE_WITH_GUIDE_PROFILE_ID",
            date: "2024-12-01T00:00:00.000Z",
            startTime: "10:00",
            endTime: "14:00",
            duration: 4,
            totalPrice: 80,
            meetingPoint: {
                address: "Thamel, Kathmandu",
                coordinates: { type: "Point", coordinates: [85.311, 27.715] },
                notes: "Wait near the coffee shop."
            }
        }),
        createRequest("Get My Bookings", "GET", "/bookings", true),
        createRequest("Get Booking", "GET", "/bookings/:id", true),
        createRequest("Confirm Booking", "PATCH", "/bookings/:id/confirm", true),
        createRequest("Complete Booking", "PATCH", "/bookings/:id/complete", true),
        createRequest("Start Booking", "PATCH", "/bookings/:id/start", true),
        createRequest("Cancel Booking", "PATCH", "/bookings/:id/cancel", true),
        createRequest("Simulate Payment", "POST", "/bookings/:id/payment", true, {
            paymentMethodId: "pm_card_visa"
        })
    ]
});

// Posts
collection.item.push({
    name: "Posts",
    item: [
        createRequest("Get Feed", "GET", "/posts/feed", true),
        createRequest("Create Post", "POST", "/posts", true, {
            title: "My Amazing Trip",
            content: "This trip was fantastic, highly recommend the temple tours.",
            type: "cultural_post",
            location: { city: "Kathmandu", country: "Nepal" }
        }),
        createRequest("Get Posts", "GET", "/posts", false),
        createRequest("Get Post", "GET", "/posts/:id", false),
        createRequest("Update Post", "PUT", "/posts/:id", true, {
            title: "Updated Trip Title",
            content: "Updated content here."
        }),
        createRequest("Delete Post", "DELETE", "/posts/:id", true),
        createRequest("Toggle Like", "POST", "/posts/:id/like", true)
    ]
});

// Comments
collection.item.push({
    name: "Comments",
    item: [
        createRequest("Add Comment", "POST", "/posts/:postId/comments", true, {
            text: "Great post!"
        }),
        createRequest("Get Comments", "GET", "/posts/:postId/comments", false),
        createRequest("Delete Comment", "DELETE", "/posts/:postId/comments/:id", true),
        createRequest("Toggle Comment Like", "POST", "/posts/:postId/comments/:id/like", true)
    ]
});

// Events
collection.item.push({
    name: "Events",
    item: [
        createRequest("Create Event", "POST", "/events", true, {
            title: "Local Photography Tour",
            description: "Learn how to photograph historical sites.",
            type: "tour",
            date: {
                start: "2024-11-20T10:00:00.000Z",
                end: "2024-11-20T15:00:00.000Z"
            },
            capacity: { max: 20 },
            location: {
                venue: "Patan Durbar Square",
                city: "Lalitpur",
                country: "Nepal",
                coordinates: { type: "Point", coordinates: [85.325, 27.672] }
            }
        }),
        createRequest("Get Events", "GET", "/events", false),
        createRequest("Get Event", "GET", "/events/:id", false),
        createRequest("Update Event", "PUT", "/events/:id", true, {
            title: "Updated Local Photography Tour"
        }),
        createRequest("Cancel Event", "DELETE", "/events/:id", true),
        createRequest("Register for Event", "PATCH", "/events/:id/register", true),
        createRequest("Cancel Event Registration", "PATCH", "/events/:id/cancel-registration", true)
    ]
});

// Messages
collection.item.push({
    name: "Messages",
    item: [
        createRequest("Create Or Get Conversation", "POST", "/messages/conversations", true, {
            participantId: "REPLACE_WITH_USER_ID"
        }),
        createRequest("Get My Conversations", "GET", "/messages/conversations", true),
        createRequest("Get Messages", "GET", "/messages/conversations/:id", true),
        createRequest("Send Message", "POST", "/messages/conversations/:id", true, {
            text: "Hi! Are you available for a tour tomorrow?"
        }),
        createRequest("Mark Message Read", "PATCH", "/messages/:id/read", true)
    ]
});

// Recommendations
collection.item.push({
    name: "Recommendations",
    item: [
        createRequest("Get Recommended Guides", "GET", "/recommendations/guides", true),
        createRequest("Get Recommended Posts", "GET", "/recommendations/posts", true),
        createRequest("Get Similar Guides", "GET", "/recommendations/guides/:id/similar", false),
        createRequest("Track Interaction", "POST", "/recommendations/track", true, {
            itemId: "REPLACE_WITH_ITEM_ID",
            itemType: "GuideProfile",
            interactionType: "view"
        }),
        createRequest("Update Preferences", "PUT", "/recommendations/preferences", true, {
            categories: ["history", "culture", "food"]
        })
    ]
});

// Safety
collection.item.push({
    name: "Safety",
    item: [
        createRequest("Trigger SOS", "POST", "/safety/sos", true, {
            coordinates: [85.3240, 27.7172]
        }),
        createRequest("Share Live Location", "POST", "/safety/location-share", true, {
            coordinates: [85.3240, 27.7172]
        }),
        createRequest("Get My Alerts", "GET", "/safety/alerts", true),
        createRequest("Resolve Alert", "PATCH", "/safety/alerts/:id/resolve", true),
        createRequest("Add Emergency Contact", "POST", "/safety/emergency-contacts", true, {
            name: "Jane Smith",
            relationship: "Mother",
            countryCode: "+1",
            phone: "5551234567"
        }),
        createRequest("Get Emergency Contacts", "GET", "/safety/emergency-contacts", true),
        createRequest("Update Emergency Contact", "PUT", "/safety/emergency-contacts/:id", true, {
            phone: "5559876543"
        }),
        createRequest("Delete Emergency Contact", "DELETE", "/safety/emergency-contacts/:id", true),
        createRequest("Get Travel Advisory", "GET", "/safety/travel-advisory/nepal", false)
    ]
});

// Upload
const formImageBody = {
    mode: "formdata",
    formdata: [
        { key: "image", type: "file", src: [] }
    ]
};
const formImagesBody = {
    mode: "formdata",
    formdata: [
        { key: "images", type: "file", src: [] },
        { key: "images", type: "file", src: [] }
    ]
};
const formVideoBody = {
    mode: "formdata",
    formdata: [
        { key: "video", type: "file", src: [] }
    ]
};
const formDocumentBody = {
    mode: "formdata",
    formdata: [
        { key: "document", type: "file", src: [] }
    ]
};

collection.item.push({
    name: "Upload",
    item: [
        createRequest("Upload Image", "POST", "/upload/image", true, formImageBody),
        createRequest("Upload Images", "POST", "/upload/images", true, formImagesBody),
        createRequest("Upload Video", "POST", "/upload/video", true, formVideoBody),
        createRequest("Upload Document", "POST", "/upload/document", true, formDocumentBody),
        createRequest("Delete File", "DELETE", "/upload/:publicId", true)
    ]
});

// Admin
collection.item.push({
    name: "Admin",
    item: [
        createRequest("Get Users", "GET", "/admin/users", true),
        createRequest("Get User Details", "GET", "/admin/users/:id", true),
        createRequest("Delete User", "DELETE", "/admin/users/:id", true),
        createRequest("Update User Status", "PATCH", "/admin/users/:id/status", true, {
            status: "suspended",
            reason: "Violation of terms"
        }),
        
        createRequest("Get Pending Guides", "GET", "/admin/guides/pending", true),
        createRequest("Get Guide Documents", "GET", "/admin/guides/:id/documents", true),
        createRequest("Verify Guide", "PATCH", "/admin/guides/:id/verify", true),
        createRequest("Reject Guide", "PATCH", "/admin/guides/:id/reject", true, {
            reason: "Documents are unclear"
        }),
        
        createRequest("Get Pending Content", "GET", "/admin/content/pending", true),
        createRequest("Get Reported Content", "GET", "/admin/content/reported", true),
        createRequest("Approve Content", "PATCH", "/admin/content/:id/approve", true),
        createRequest("Reject Content", "PATCH", "/admin/content/:id/reject", true, {
            reason: "Inappropriate content"
        }),
        
        createRequest("Get Active Alerts", "GET", "/admin/safety/active-alerts", true),
        createRequest("Get All Alerts", "GET", "/admin/safety/alerts", true),
        createRequest("Acknowledge Alert", "PATCH", "/admin/safety/alerts/:id/acknowledge", true),
        
        createRequest("Get Dashboard Overview", "GET", "/admin/analytics/overview", true),
        createRequest("Get Booking Analytics", "GET", "/admin/analytics/bookings", true),
        createRequest("Get User Analytics", "GET", "/admin/analytics/users", true),
        createRequest("Get Content Analytics", "GET", "/admin/analytics/content", true)
    ]
});

const outputPath = path.join(__dirname, 'TreTies_API_Collection.json');
fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2));

console.log('Collection created successfully at', outputPath);
