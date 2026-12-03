# Flashing ESP32 S2 Mini

**Easiest way: the browser flasher — no software, no downloads, no offsets.**
Open https://zeppelin500.github.io/MBusino/ in Chrome or Edge, pick **MBusino** or **MBusino 5S** and press **Install**.

1. Connect the S2 Mini with a USB **data** cable.
2. Put the board in boot mode: press and hold **BOOT**, press **RESET** once, release **BOOT**.
3. Open the page, select the version (newest is preselected) and your variant.
4. Press **Install**, choose the serial port and wait for the progress dialog to finish.
5. The board reboots and opens the **MBusino Setup Portal** (Wi-Fi `MBusino Setup Portal`, `192.168.4.1`).

Flashing erases the stored settings (Wi-Fi, MQTT, M-Bus); re-enter them in the setup portal afterwards.

## Manual flashing (advanced)

If the browser flasher is not an option, use https://adafruit.github.io/Adafruit_WebSerial_ESPTool/ with the files from the release tag:

**MBusino**

- https://github.com/Zeppelin500/MBusino/tree/main/src/MBusino/build/esp32.esp32.lolin_s2_mini

**MBusino5S**

- https://github.com/Zeppelin500/MBusino/tree/main/src/MBusino5S/build/esp32.esp32.lolin_s2_mini

Steps:

* connect the S2 Mini with USB
* press and hold **BOOT**, press **RESET**, release **BOOT**
* press **Connect** and choose the USB port
* if connected click **Erase** and wait for finish
* you may have to connect again
* flash all 4 files with these offsets

**MBusino**

* Offset 0x1000 — `MBusino.ino.bootloader.bin`
* Offset 0x8000 — `MBusino.ino.partitions.bin`
* Offset 0xe000 — `boot_app0.bin`
* Offset 0x10000 — `MBusino.ino.bin`

**MBusino5S**

* Offset 0x1000 — `MBusino5S.ino.bootloader.bin`
* Offset 0x8000 — `MBusino5S.ino.partitions.bin`
* Offset 0xe000 — `boot_app0.bin`
* Offset 0x10000 — `MBusino5S.ino.bin`

--> done

<img src="https://github.com/Zeppelin500/MBusino/blob/main/pictures/AdafruitESPtool.png" width="400">
