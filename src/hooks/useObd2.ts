import { useCallback, useEffect, useState } from 'react';
import {
  ShiftDriveLauncher,
  getPairedBluetoothDevices,
  isNativeAndroid,
  type PairedBluetoothDevice,
} from '../services/capacitorBridge';
import type { Obd2Telemetry } from '../types';

const OBD_ENABLED_KEY = 'shiftdrive_obd_enabled_v1';
const OBD_ADDR_KEY = 'shiftdrive_obd_addr_v1';
const OBD_NAME_KEY = 'shiftdrive_obd_name_v1';

export function useObd2(_gpsSpeedKmh: number) {
  const [enabled, setEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(OBD_ENABLED_KEY) === 'true';
  });
  const [connected, setConnected] = useState<boolean>(false);
  const [deviceAddress, setDeviceAddress] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(OBD_ADDR_KEY) ?? '';
  });
  const [deviceName, setDeviceNameState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(OBD_NAME_KEY) ?? '';
  });
  const [pairedDevices, setPairedDevices] = useState<PairedBluetoothDevice[]>([]);
  const [coolantC, setCoolantC] = useState<number>(-999);
  const [batteryV, setBatteryV] = useState<number>(NaN);
  const [ecuSpeed, setEcuSpeed] = useState<number>(-1);
  const [hybridSoc, setHybridSoc] = useState<number>(-1);
  const [evMode, setEvMode] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshDevices = useCallback(async () => {
    const list = await getPairedBluetoothDevices();
    setPairedDevices(list);
    return list;
  }, []);

  useEffect(() => {
    if (enabled && isNativeAndroid()) {
      void refreshDevices();
    }
  }, [enabled, refreshDevices]);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    let handle: { remove: () => Promise<void> } | null = null;
    void ShiftDriveLauncher.addListener('obd2Data', (data) => {
      setConnected(Boolean(data.connected));
      if (data.deviceName) setDeviceNameState(data.deviceName);
      if (typeof data.coolantC === 'number') setCoolantC(data.coolantC);
      if (typeof data.batteryV === 'number') setBatteryV(data.batteryV);
      if (typeof data.ecuSpeed === 'number') setEcuSpeed(data.ecuSpeed);
      if (typeof data.hybridSoc === 'number') setHybridSoc(data.hybridSoc);
      if (typeof data.evMode === 'boolean') setEvMode(data.evMode);
      setError(data.error ?? null);
    }).then((h) => {
      handle = h;
    });

    return () => {
      if (handle) void handle.remove();
    };
  }, []);

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
    try {
      window.localStorage.setItem(OBD_ENABLED_KEY, String(next));
    } catch {
      // Ignore
    }
    if (!next) {
      setConnected(false);
      setCoolantC(-999);
      setBatteryV(NaN);
      setEcuSpeed(-1);
      setHybridSoc(-1);
      setEvMode(false);
      setError(null);
      if (isNativeAndroid()) {
        void ShiftDriveLauncher.disconnectObd2().catch(() => undefined);
      }
    }
  }, []);

  const selectDevice = useCallback(
    async (device: PairedBluetoothDevice) => {
      setDeviceAddress(device.address);
      setDeviceNameState(device.name);
      try {
        window.localStorage.setItem(OBD_ADDR_KEY, device.address);
        window.localStorage.setItem(OBD_NAME_KEY, device.name);
      } catch {
        // Ignore
      }
      if (isNativeAndroid()) {
        setError(null);
        const res = await ShiftDriveLauncher.connectObd2({
          address: device.address,
          name: device.name,
        });
        setConnected(Boolean(res.ok));
        if (!res.ok) setError(res.error ?? 'Connection failed');
      }
    },
    []
  );

  const reconnect = useCallback(async () => {
    if (!enabled || !deviceAddress || !isNativeAndroid()) return;
    const res = await ShiftDriveLauncher.connectObd2({
      address: deviceAddress,
      name: deviceName,
    });
    setConnected(Boolean(res.ok));
    if (!res.ok) setError(res.error ?? 'Connection failed');
  }, [deviceAddress, deviceName, enabled]);

  const telemetry: Obd2Telemetry = {
    enabled,
    connected: enabled && connected,
    deviceName,
    coolantC: enabled && connected ? coolantC : -999,
    batteryV: enabled && connected ? batteryV : NaN,
    ecuSpeed: enabled && connected ? ecuSpeed : -1,
    hybridSoc: enabled && connected ? hybridSoc : -1,
    evMode: enabled && connected ? evMode : false,
  };

  return {
    telemetry,
    deviceAddress,
    pairedDevices,
    error,
    setEnabled,
    selectDevice,
    refreshDevices,
    reconnect,
  };
}
