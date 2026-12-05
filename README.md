# MBusino
[![version](https://img.shields.io/badge/version-1.3.5-brightgreen.svg)](CHANGELOG.md)<br/>
### M-Bus --> MQTT-Gateway with shields for ESPs

A **Plug and Play** solution.

M-Bus decoding uses the project's own library [**MBusinoLib**](https://github.com/Zeppelin500/MBusinoLib). Test the library [**via Wokwi.**](https://wokwi.com/projects/402235052803622913)
The serial data link layer communication is handled by [**MBusCom**](https://github.com/Zeppelin500/MBusCom).

Mbusino has a captive and setup portal to configure WiFi, MQTT, M-Bus, and Sensors.

**Flash in the browser (no Arduino IDE):** [MBusino Web Flasher](https://zeppelin500.github.io/MBusino/) — USB, Chrome/Edge, pick variant and version. ESP8266 D1 mini boards are included too; if Web Serial cannot flash your board, use the Arduino IDE as fallback.

## Code

the project is developed with **Arduino IDE 2**, source code and .bin files will be find at the **src** folder.  

**MBusino** code is for a single M-Bus Slave

**MBusino5S** code is for up to 5 Slaves

## Hardware

### MBusino

The original MBusino decodes M-Bus and can also optional read out different sensors, see below. Network connection only via the build in ESP32 WiFi.
- M-Bus e.g. heatmeter (up to five slaves, use the 5S code)
- OneWire 5x DS18B20, temperature
- I²C BME280, temperatur, r. humidity, air pressure

The MBusino is usable for "only M-Bus" or "only sensor measuring" as well. Beside the USB power supply of The ESP is no other adapter necessary.

Use 2,54mm terminals or JST XH to connect the DS18B20

You will find a 3D-printable PCB case inside the case folder. The edition Z need a different case, usable for both versions. 
The PCB is designed with fritzing.

M-Bus is provided by a piggyback M-Bus master.
There are two MBusino versions available for two different M-Bus masters.

The "old" version for a chinese M-Bus Master. 
https://a.aliexpress.com/_EyQhgIZ --> the Master **NOT the Slave!** 
Supported ESP-Boards: ESP8266 D1 mini, or D1 mini Pro(4M) with extern antenna for better Wifi range and the ESP32 S2 mini

<img src="pictures/MBusino.jpg" width="300">

The new "**edition Z**" version for a german M-Bus master from Zihatec. Many thanks to HWHardsoft for making the board available especially for us.
https://www.hwhardsoft.de/2024/10/08/m-bus-master-breakout
Work only with the ESP S2 mini.

<img src="pictures/edition_z.jpg" width="300">

### MBusino Nano

A pure M-Bus --> MQTT gateway without extra sensor measuring but with Wifi **and** Ethernet connectivity.
ESP32 C3 Supermini with W5500 Lite Ethernet Modul and Zihatec M-Bus Modul.

<img src="pictures/MBusinoNano1.jpg" width="300">
<img src="pictures/MBusinoNano2.jpg" width="300">

To save money, I place omnibus orders for all parts beside the M-Bus Master.

## Access Point to configure,  MBusino Setup Portal

* SSID **MBusino Setup Portal** IP(normally not needed): 192.168.4.1
* If Mbusino do not find a known network, he start an AP for 5 minutes. After this period, he will restart and search again.
* In known networks, you will find the IP of the portal under **MBusino** in your router. The LED also blinks the last octet of that IP (see *LED status and IP blink code* below).

<img src="pictures/MBusino_Setup_Portal.jpg" width="300" height="600">

## M-Bus debug page

Open `http://<MBusino>/mbus` (while MQTT is connected) to watch the last 10 M-Bus polls - time, address, status (OK / no data / bad frame) and the raw telegram in hex - plus the last decoded telegram (header and records). The page refreshes every 2 s, shows the time until the next poll and has a **Poll now** button; the same data is available as JSON at `/mbus.json`.

Available on all ESP32 variants (MBusino, MBusino5S, MBusinoNano, MBusinoNano5S).

## LED status and IP blink code

The built-in LED shows the state of the device:

* **IP known, MQTT not (yet) connected** - the LED blinks the **last octet** of the assigned IP address, so the address for the setup portal no longer has to be looked up in the router (e.g. after a cable was plugged in):
  * a **marker** first: LED on for 1.5 s
  * then the three digits of the last octet (hundreds, tens, units): each digit *n* as *n* short blinks (250 ms on / 250 ms off)
  * a **zero** is shown as a fast flicker (6 times 50 ms on / 50 ms off) instead of a pause, so its position stays recognisable
  * example **.123**: long on - 1x blink - 2x - 3x - long on ...
* **MQTT connected** - the blink code stops; MBusino/MBusino5S show the usual alive pulse, the Nano variants keep the LED **on permanently** (their built-in LED is active-low: LOW = lit), so a steadily lit LED means "broker connected".

The code runs only while MQTT is not connected and does not affect the network connection itself.

## MQTT Output
Use MQTT Explorer (PC) or [**MQTT Browser**](https://github.com/ZeppelinsBot/MQTTBrowser) (Android) to see the MQTT Output.

<img src="pictures/mqttOutput.png" width="300">

## Home-Assistant

If you use Home Assistant, MBusino supports autodiscover. You need only the MQTT integration and MBusino will be find as device with all records.
Every 256th record message is a autodiscover message. 
If you use not Home Assistant, no matter. All records will be send as MQTT message.


## M-Bus Polling (optional)

Normaly M-Bus request is set with an interval at the GUI. But in special cases you can set the interval to a long period to save slave battery life and poll the M-Bus records by a MQTT request as often as you want between. E.g. M-Bus Interval 2.592.000 sec. (30 days) and poll high frequently between in interesting phases.

### MBusino
* MQTT Topic: MBusino/mbusPolling
* MQTT Payload: no matter

### MBusino5S
* MQTT Topic: MBusino/mbusPolling
* MQTT Payload: M-Bus Address in decimal (you can also request addresses witch are not stored in the GUI)

## calibration capabilities 

Most DS18B20 are faked and out of specifications.
You can calibrate the sensors by sending a MQTT message to MBusino.
Subscribe at topic MBusino/cal/# for calibration replies. 

### 1. Set the average of all DS sensors
* MQTT Topic: MBusino/calibrateAverage
* MQTT Payload: no matter

Make the average of the connected sensors and add an offset to every sensor. After the calibration, all sensors will show the same value.
You have to bring all connected sensors to the same environment, wait a little bit and send the calibration message.

### 2. Calibrate to a connected Bosch BME280 Sensor
* MQTT Topic: MBusino/calibrateBME
* MQTT Payload: no matter

Make an offset for every DS sensor based at the meassured value of the BME sensor. After the calibration, all sensors will show the same value.
You have to bring all connected sensors to the same environment, wait a little bit and send the calibration message.

### 3. Calibration by hand
* MQTT Topic: MBusino/calibrateSensor
* MQTT Payload: Number of the Sensor to calibrate (only the number). e.g.S3 = 3
* MQTT Topic: MBusino/calibrateValue
* MQTT Payload: a float number e.g. -0.15

Manipulate the offset of a single sensor by sending sensor numbers and values. The transmitted value will be added to the current offset. First chose the sensor, then send the value. If a sensor is chosed, multiple manipulations of the same sensor are possible.


### 4. Set all offsets to zero
* MQTT Topic: MBusino/calibrateSet0
* MQTT Payload: no matter

Self explanatory.

## known issues / limitations
- Flashing over USB is only possible, if the M-Bus master is not connected (only D1 mini). OTA update work fine.

- Do not use 2 Boards simultaneously without changing thr Name or it cause in network problems, both boards becomes unreachable. 

- M-Bus should work with most M-Bus devices. If you have M-Bus issues, let me know.

- ~~No support of multi telegram messages. Only the first telegram will be decoded~~ done!

- ~~passwords are limited to 29 characters~~ done! now 64 characters 

- If no broker is connected. M-Bus communication is disabled. So, you can't also not change M-Bus addresses from the access point connection.
  
- Some power delivery / quick charge power supplies switch off afer a certain time, because the MBusino requires too little power. Use old addapters without "intelligence". 1A is more then enough.


## Credits
* AllWize for the MbusPayload library -- the first code base of the MBusinoLib to decode M-Bus
* HWHardsoft and TrystanLea for the M-Bus communication

## Current topics

https://github.com/Zeppelin500/MBusino/discussions

## Tutorial

https://github.com/Zeppelin500/MBusino/tree/main/tutorial

## Licence
****************************************************
This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or (at your option) any later version. This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License for more details.
You should have received a copy of the GNU General Public License along with this program.  If not, see <http://www.gnu.org/licenses/>.
****************************************************
![PCB](/pictures/MBusino_V05_Leiterplatte.png)
![Bild](pictures/case.jpg)

