# Google Maps API Setup Guide

## Current Issue
The Google Maps API key exists but billing is not enabled, causing the error:
"This page can't load Google Maps correctly" - BillingNotEnabledMapError

## Solution Steps

### 1. Enable Billing
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Navigate to "Billing" in the left sidebar
4. Enable billing for your project

### 2. Enable Required APIs
1. Go to "APIs & Services" → "Library"
2. Search for and enable:
   - Google Maps JavaScript API
   - Google Maps Geocoding API
   - Google Places API (if using location search)

### 3. Verify API Key
1. Go to "APIs & Services" → "Credentials"
2. Find your API key
3. Click "Edit" and ensure these APIs are enabled:
   - Maps JavaScript API
   - Geocoding API
   - Places API

### 4. Set Usage Limits (Optional but recommended)
1. In the API key settings, set daily quotas to control costs
2. Recommended limits for development:
   - Maps JavaScript API: 1,000 requests/day
   - Geocoding API: 100 requests/day

## Alternative Solutions

### Temporary Workaround
The platform includes a fallback coordinate-based visualization that works without Google Maps. This allows users to:
- See builder locations on a coordinate grid
- Click builders to view details
- Use all filtering and search functions
- Access the complete platform functionality

### Free Google Maps Usage
Google provides $200 monthly credit for Maps API usage, which covers:
- ~28,000 map loads per month
- ~40,000 geocoding requests per month

This should be sufficient for most development and small-scale production use.

## Testing
After enabling billing:
1. Refresh the application
2. The map should load automatically
3. All clustering and zoom features will work as designed

## Support
If issues persist after enabling billing:
1. Check the browser console for specific error messages
2. Verify API key permissions in Google Cloud Console
3. Ensure the domain is authorized (if using domain restrictions)