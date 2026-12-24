# Puget Sound Ferry Tracker

https://github.com/user-attachments/assets/a9d396af-ccd2-4807-8002-7eb260fa7a30

A ferry tracker for your iPhone, built with Scriptable.

I made this to make it easier to keep an eye on ferry activity around Puget Sound without constantly checking the WSDOT website. It uses live WSDOT ferry data and displays vessel information on a custom map right on your iPhone Home Screen.

Currently supports three routes:

- Bainbridge Island – Seattle
- Bremerton – Seattle
- Kingston – Edmonds

---

# Getting Started

**New here? Follow these instructions to get the tracker running on your iPhone.**

### What you'll need

- An iPhone
- The free [Scriptable app](https://apps.apple.com/app/scriptable/id1405459188)
- A WSDOT API access code
- A CARTO API key
- An internet connection

### 1. Download the tracker

The easiest way to install the tracker is to use the `.scriptable` file included in this repository.

1. Open this GitHub repository on your iPhone.
2. Find the file ending in `.scriptable`.
3. Tap the file, then choose **Download** or **View raw**, depending on the GitHub page you're using.
4. Open the downloaded file from the Files app.
5. Tap the Share button and choose **Scriptable** if your iPhone doesn't open it there automatically.
6. Follow the prompts to add the tracker to Scriptable.

You can also download the `.js` source file from this repository if you prefer to install it manually.

### 2. Set up your API keys

Open the tracker directly inside Scriptable and run it.

The first run will ask you to enter two API keys.

**WSDOT API access code**

The script will give you the option to visit WSDOT and get your own access code. Follow the registration instructions, then return to Scriptable and enter it.

WSDOT API documentation:

https://www.wsdot.wa.gov/ferries/api/vessels/documentation/

**CARTO API key**

You'll also need a CARTO account and API key for the map.

The script will direct you to CARTO so you can get your key. Once you have it, return to Scriptable and enter it.

CARTO:

https://carto.com/

Both keys are saved on your iPhone using Scriptable's Keychain, so you shouldn't have to enter them again every time you open the tracker.

**Important:** Complete the initial setup by running the script inside Scriptable. The Home Screen widget can't display the prompts needed to enter API credentials.

### 3. Add the widget to your Home Screen

1. Go back to your iPhone Home Screen.
2. Touch and hold an empty area.
3. Tap the option to add a widget.
4. Search for **Scriptable**.
5. Find and select the **Medium** widget size.
6. Add it to your Home Screen.
7. Touch and hold the widget and select **Edit Widget**.
8. Choose `Puget Sound Ferry Tracker` from the script list.

**Make sure you select the Medium widget.** The tracker is designed around this layout, and other sizes may not display everything correctly.

That's it! Your ferry tracker should now appear on your Home Screen.

### 4. Allow location access

If you want to use the nearby-terminal notification feature, allow Scriptable to access your location when prompted.

The tracker only monitors arrivals at a supported terminal when you're within two miles of it.

---

# What it does

- Shows live ferry vessel information from WSDOT.
- Displays ferry activity on a custom map.
- Supports Bainbridge, Bremerton, and Kingston routes.
- Checks your distance from nearby ferry terminals.
- Can notify you when an arrival is detected at your nearby terminal.
- Saves map tiles locally for seven days to reduce repeat map requests.
- Keeps your API keys saved on your device.

## A few things to know

The widget doesn't update continuously. iOS decides when Home Screen widgets refresh, so the information you see might not always be current.

Arrival notifications also depend on the script running. They aren't guaranteed to come through the exact moment a ferry docks. A notification may appear the next time the tracker runs and detects an arrival.

The two-mile notification rule depends on your phone's location accuracy and whether Scriptable has permission to access your location.

You'll also need an internet connection for live ferry information and map tiles that haven't already been cached.

## Data sources

Ferry and terminal information comes from the Washington State Department of Transportation.

**Data provided by WSDOT.**

https://wsdot.wa.gov/about/policies/use-travel-information

The map uses CARTO basemap services and OpenStreetMap geographic data.

Map attribution:

**© OpenStreetMap contributors · © CARTO**

https://www.openstreetmap.org/copyright

https://carto.com/attribution/

## A quick note

This is an independent project and is not an official WSDOT or Washington State Ferries app.

Ferry information can occasionally be delayed, inaccurate, or unavailable. Always check official WSDOT and Washington State Ferries information before making travel decisions.

CARTO has restrictions on displaying maps on moving vehicles. Don't assume the map is approved for CarPlay, in-vehicle displays, or use aboard a moving ferry.

## Found a problem?

If something isn't working, feel free to open an issue on GitHub.

If you include Scriptable logs, please make sure to remove your API keys and any personal information first.

Thanks for checking out the project!
