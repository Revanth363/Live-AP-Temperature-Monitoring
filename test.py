import requests
from bs4 import BeautifulSoup

url = "http://desweather.ap.gov.in/Realtime/Temp.jsp"

# Step 1: Send request
response = requests.get(url)

# Step 2: Check status
print("Status Code:", response.status_code)

# Step 3: Parse HTML
soup = BeautifulSoup(response.text, "html.parser")

# Step 4: Find all table rows
rows = soup.find_all("tr")

weather_data = []

# Step 5: Extract data
for row in rows:

    cols = row.find_all("td")

    # Skip rows without proper columns
    if len(cols) >= 7:

        station_id = cols[1].text.strip()
        district = cols[2].text.strip()
        mandal = cols[3].text.strip()
        location = cols[4].text.strip()
        temperature = cols[5].text.strip()
        last_updated = cols[6].text.strip()

        data = {
            "station_id": station_id,
            "district": district,
            "mandal": mandal,
            "location": location,
            "temperature": temperature,
            "last_updated": last_updated
        }

        weather_data.append(data)

# Step 6: Print first 10 records
for item in weather_data[10:]:
    print(item)

# Step 7: Total records
print("\nTotal Stations:", len(weather_data))