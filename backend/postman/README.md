# Postman API Testing Guide for TreTies

This folder contains the complete Postman setup to test your TreTies API easily without needing to manually copy/paste tokens or URLs.

## Files Included
- `TreTies_API_Collection.json`: The fully-structured API collection with mapped endpoints categorized into folders.

## Folder Structure of the Collection
Inside Postman, the imported collection will create this exact structure:
```
TreTies API /
├── Health Check     (Validate if backend is up)
├── Auth             (Register, Login, Me)
├── Guides           (Search guides, Get guide by ID)
├── Profiles         (Get and Update currently logged in profile)
├── Posts            (Read cultural feed)
└── Events           (Retrieve events list)
```

## How to Import & Use

1. **Open Postman** and click the **"Import"** button at the top left.
2. Select or drag-and-drop the `TreTies_API_Collection.json` file from this folder.
3. Once imported, you will see a collection named **"TreTies API"** in your left-hand sidebar.
4. **Environment Variables**:
   - The collection contains pre-defined variables (`BASE_URL` set to `http://localhost:5000` and `TOKEN` which is empty).
   - You **do not** need to create a separate environment; values are managed natively in the collection.

## Automatic Authentication Magic 🪄
1. Open the **"Auth" -> "Login User"** request.
2. The JSON body is pre-filled with the credentials for `traveler1@test.com`. Keep your backend server running (`npm run dev`) and hit **Send**.
3. *Notice:* I have added a post-request script to the login endpoint. It will **automatically capture the JWT token** from the response and set it as the `{{TOKEN}}` variable for the entire collection.
4. Now, if you go to any secure route like **"Profiles" -> "Get My Profile"**, you can just click **Send** and it will automatically attach the correct `Bearer <token>` derived from your latest login!

## Using URL Variables
For GET requests fetching single instances (like `Get Guide Profile by ID`):
1. In Postman, open the **Variables** tab of the entire collection configuration (click the physical Collection Name root folder).
2. Look for `GUIDE_ID`. Paste any real MongoDB ObjectId `_id` you get from running `Search Verified Guides`.
3. Hit send on the single ID fetch. 

Happy testing! Let me know if you want to expand coverage for other sub-endpoints (like Admin tools or Media upload endpoints).
