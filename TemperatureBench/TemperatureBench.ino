// Classic ESP32 DevKit, externally powered DS18B20 on GPIO 4
#include <OneWire.h>
#include <DallasTemperature.h>
OneWire bus(4);
DallasTemperature probe(&bus);
void setup(){
  Serial.begin(115200);
  probe.begin();
}
void loop(){
  probe.requestTemperatures();
  float t=probe.getTempCByIndex(0);
  // Conservative demonstration range for a room-temperature water sample
  if(isfinite(t) && t>=0 && t<=50)
    Serial.printf("{\"tempC\":%.2f}\n",t);
  else Serial.println("{\"tempC\":null}");
  delay(2000);
}
