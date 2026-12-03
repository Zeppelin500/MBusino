# Flashing ESP32 C3 SuperMini for MBusino Nano

**Easiest way: the browser flasher — no software, no downloads, no offsets.**
Open https://zeppelin500.github.io/MBusino/ in Chrome or Edge, pick **MBusino Nano** or **MBusino Nano 5S** and press **Install**.

1. Connect the C3 SuperMini with a USB **data** cable.
2. Put the board in boot mode: press and hold **BOOT**, press **RESET** once, release **BOOT**.
3. Open the page, select the version (newest is preselected) and your variant.
4. Press **Install**, choose the serial port and wait for the progress dialog to finish.
5. The board reboots and opens the **MBusino Setup Portal** (Wi-Fi `MBusino Setup Portal`, `192.168.4.1`).

Flashing erases the stored settings (Wi-Fi, MQTT, M-Bus); re-enter them in the setup portal afterwards.

## Manual flashing (advanced)

If the browser flasher is not an option, use https://adafruit.github.io/Adafruit_WebSerial_ESPTool/ with the files from the release tag:

**MBusino Nano**

- https://github.com/Zeppelin500/MBusino/tree/main/src/MBusinoNano/build/esp32.esp32.makergo_c3_supermini

**MBusino Nano 5S**

- https://github.com/Zeppelin500/MBusino/tree/main/src/MBusinoNano5S/build/esp32.esp32.makergo_c3_supermini

Steps:

* connect the C3 SuperMini with USB
* press and hold **BOOT**, press **RESET**, release **BOOT**
* press **Connect** and choose the USB port
* if connected click **Erase** and wait for finish
* you may have to connect again
* flash all 4 files with these offsets

**MBusino Nano**

* Offset 0x0000 — `MBusinoNano.ino.bootloader.bin`
* Offset 0x8000 — `MBusinoNano.ino.partitions.bin`
* Offset 0xe000 — `boot_app0.bin`
* Offset 0x10000 — `MBusinoNano.ino.bin`

**MBusino Nano 5S**

* Offset 0x0000 — `MBusinoNano5S.ino.bootloader.bin`
* Offset 0x8000 — `MBusinoNano5S.ino.partitions.bin`
* Offset 0xe000 — `boot_app0.bin`
* Offset 0x10000 — `MBusinoNano5S.ino.bin`

--> done

<img src="https://github.com/Zeppelin500/MBusino/blob/main/pictures/AdafruitESPtool_C3.png" width="400">
