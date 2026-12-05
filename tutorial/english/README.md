# MBusino Tutorial English

**Edition Z for the Zihatec M-Bus Master is using a ESP32 S2 mini! Skip flashing of ESP 8266 D1 mini and use this [tutorial](https://github.com/Zeppelin500/MBusino/blob/main/tutorial/Flashing_ESP32S2_Mini/README.md) for flashing. **For MBusino Nano use this [flash tutorial](https://github.com/Zeppelin500/MBusino/blob/main/tutorial/Flashing_ESP3_C3_Supermini/README.md).** Start then with Point 9**

**All boards, including the ESP8266 D1 mini, can use the [MBusino Web Flasher](https://zeppelin500.github.io/MBusino/) — no downloads, no offsets. The steps below remain as a fallback for the ESP8266 D1 mini via web.esphome.io.**

## You can flash the MBusino with https://web.esphome.io

1. Download the Bin from https://github.com/Zeppelin500/MBusino/blob/main/src/MBusino/build/esp8266.esp8266.d1_mini/MBusino.ino.bin

2. open https://web.esphome.io with the Chrome-Browser

3. Connect your 8266er with the COM-Port XX

4. Click on "INSTALL" not "PREPARE FOR FIRST USER
![Step4](https://github.com/Zeppelin500/MBusino/assets/32666091/7ff901e5-4994-49f9-a2c1-f914df4c7fb3)

5. Click on "Datei auswählen" and chose MBusino.ino.bin
![Step5](https://github.com/Zeppelin500/MBusino/assets/32666091/221017c4-1a4b-4e81-8c4e-e0d9ce51a9d1)

6. Click on "INSTALL"
![Step6](https://github.com/Zeppelin500/MBusino/assets/32666091/b70db0ed-884b-4ca2-9f67-002f8dbabd9b)

7. Wait for finishing the Flash-Process
![Step7](https://github.com/Zeppelin500/MBusino/assets/32666091/5b327ce6-a832-4b6d-8381-7ecec4572459)

8. Flashing is completed successfully 
![Step8](https://github.com/Zeppelin500/MBusino/assets/32666091/782f9d0a-45da-4c94-b262-aa562115c390)

9. Search the MBusino Wlan Access-Point "MBusino Setup Portal" with your Smartphone

10. Configure your Mqtt-Broker and your WLAN

![SetupPortal](https://github.com/Zeppelin500/MBusino/blob/main/pictures/MBusino_Setup_Portal.jpg)

* With multible MBusino in network, you have to change the name or it caouse in network problems .
* Minimum for intervalls is Sensors 2 sec., M-Bus 4 sec. 
* At MQTT Broker you can set an IP or a address. E.g. **192.168.1.7** oder **test.mosquitto.org** no https:// oder mqtt:// only addresse


If MBusino do not find a known network, Accesspoint will accessable for 5 minutes. after this periode he restart and search again.
You will find the IP in your router.


## MQTT and HomeAssistant

### Autodiscover

from version 0.9.0, MBusino supports Home Assistant autodiscover. You need only the MQTT integration and MBusino will be find as device with all records.
The third record message is a autodiscover message and every 256th recurring.

### per hand

With the Software **MQTT Explorer** at PC or [**MQTT Browser**](https://github.com/ZeppelinsBot/MQTTBrowser) at your mobile you will see the mqtt messages.
in attachement you will find a HA Config file as example. But you have to change something to your MQTT messages.

Every value has its own sensor. **state_topic** is the MQTT topic, depends on the topics at MQTT Explorer.
```
mqtt:
 sensor:
     - unique_id: MBusino_Leistung
      name: "Leistung"
      device_class: power
      state_topic: "MBusino/MBus/4_power"     
      unit_of_measurement: "W"
```

## MBusino update

With the ESPHome Webtool, you will loose al your datas during update. Use instead  **[IP_of_MBusino]/update** and all datas will retain.

![Update](https://github.com/Zeppelin500/MBusino/blob/main/pictures/update.png)



## IP blink code (LED)

As long as the device has an IP but is not (yet) connected to MQTT, the built-in LED blinks the last octet of its IP address:

* a **marker** first: LED on for 1.5 s
* then the three digits (hundreds, tens, units): each digit *n* as *n* short blinks (250 ms on / 250 ms off)
* a **zero** is a fast flicker (6 times 50 ms on / 50 ms off)
* example **.123**: long on - 1x - 2x - 3x - long on ...

So the IP of the setup portal can be read off the LED instead of searching for it in the router. Once MQTT is connected the code stops.
