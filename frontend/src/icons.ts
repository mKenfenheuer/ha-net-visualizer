import {
  mdiAccessPoint,
  mdiAccessPointNetwork,
  mdiAirFilter,
  mdiBatteryHeartVariant,
  mdiBellRing,
  mdiBlindsHorizontal,
  mdiButtonPointer,
  mdiChip,
  mdiDoorOpen,
  mdiFan,
  mdiGestureTapButton,
  mdiHelpCircleOutline,
  mdiHomeAssistant,
  mdiLightbulb,
  mdiLock,
  mdiMotionSensor,
  mdiPowerPlug,
  mdiRobotVacuum,
  mdiRouterNetwork,
  mdiRouterWireless,
  mdiSpeaker,
  mdiThermometer,
  mdiThermostat,
  mdiValve,
  mdiWaterPercent,
  mdiWifi,
  mdiWindowOpenVariant,
  mdiZigbee,
} from "@mdi/js";
import type { NvNode } from "./types";

const HINTS: Record<string, string> = {
  light: mdiLightbulb,
  switch: mdiPowerPlug,
  cover: mdiBlindsHorizontal,
  climate: mdiThermostat,
  lock: mdiLock,
  fan: mdiFan,
  media_player: mdiSpeaker,
  vacuum: mdiRobotVacuum,
  valve: mdiValve,
  siren: mdiBellRing,
  button: mdiGestureTapButton,
  sensor: mdiThermometer,
  "sensor.humidity": mdiWaterPercent,
  "sensor.temperature": mdiThermometer,
  "sensor.pm25": mdiAirFilter,
  "sensor.carbon_dioxide": mdiAirFilter,
  "sensor.aqi": mdiAirFilter,
  binary_sensor: mdiButtonPointer,
  "binary_sensor.door": mdiDoorOpen,
  "binary_sensor.window": mdiWindowOpenVariant,
  "binary_sensor.opening": mdiDoorOpen,
  "binary_sensor.motion": mdiMotionSensor,
  "binary_sensor.occupancy": mdiMotionSensor,
  "binary_sensor.presence": mdiMotionSensor,
  "binary_sensor.battery": mdiBatteryHeartVariant,
  otbr: mdiRouterNetwork,
};

export function nodeIcon(node: NvNode): string {
  switch (node.role) {
    case "hub":
      return mdiHomeAssistant;
    case "network":
      return node.protocol === "ip" ? mdiWifi : mdiAccessPointNetwork;
    case "coordinator":
      return mdiZigbee;
    case "border_router":
      return mdiRouterNetwork;
    default:
      break;
  }
  if (node.icon_hint && HINTS[node.icon_hint]) return HINTS[node.icon_hint];
  if (node.icon_hint) {
    const domain = node.icon_hint.split(".")[0];
    if (HINTS[domain]) return HINTS[domain];
  }
  switch (node.role) {
    case "router":
    case "leader":
      return mdiRouterWireless;
    case "reed":
      return mdiAccessPoint;
    case "end_device":
    case "sleepy_end_device":
      return mdiChip;
    default:
      return mdiHelpCircleOutline;
  }
}

export const PROTOCOL_COLORS: Record<string, string> = {
  hub: "var(--primary-color)",
  zigbee: "var(--nv-zigbee-color)",
  thread: "var(--nv-thread-color)",
  ip: "var(--nv-ip-color)",
};

export const LEVEL_COLORS: Record<string, string> = {
  good: "var(--nv-good-color)",
  fair: "var(--nv-fair-color)",
  poor: "var(--nv-poor-color)",
  unknown: "var(--nv-unknown-color)",
};
