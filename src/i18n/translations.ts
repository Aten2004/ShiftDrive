import type { CompanionAppId, Language, WeatherCondition } from '../types';

export interface Translations {
  brandSubtitle: string;
  gpsLive: string;
  gpsSim: string;
  themes: {
    sky: string;
    city: string;
    mint: string;
  };
  topBar: {
    mileage: string;
    voiceNotes: string;
    breakMode: string;
    simulator: string;
    obd2: string;
    smartHome: string;
  };
  telemetry: {
    speedUnit: string;
    heading: string;
    tripDistance: string;
    tripTime: string;
    endTrip: string;
    standby: string;
    cruise: string;
    overspeed: string;
    careStripPrefix: string;
  };
  weather: {
    title: string;
    feelsLike: string;
    rainChance: string;
    pm25: string;
    sourceApi: string;
    sourceFallback: string;
    sourceSimulated: string;
    refresh: string;
    cabinAlert: string;
    conditions: Record<WeatherCondition, string>;
    aqi: {
      good: string;
      moderate: string;
      sensitive: string;
      high: string;
    };
  };
  appointment: {
    title: string;
    sourceBadge: string;
    navigateNow: string;
    eta: string;
    km: string;
    min: string;
    startsIn: string;
    startsInHr: string;
    started: string;
    tags: {
      site: string;
      client: string;
      warehouse: string;
      audit: string;
    };
  };
  quickLaunch: {
    savedPlaces: string;
    editPlace: string;
    smartHomeTitle: string;
    manageWebhooks: string;
    appsTitle: string;
    splitScreen: string;
    splitScreenSub: string;
    voiceTitle: string;
    voiceIdle: string;
    voiceListening: string;
    voiceSimulated: string;
    voiceTapStop: string;
    mapsOnly: string;
    companions: Record<CompanionAppId, string>;
  };
  quickPlaceModal: {
    title: string;
    subtitle: string;
    nameLabel: string;
    queryLabel: string;
    companionLabel: string;
    autoSplitLabel: string;
    save: string;
    reset: string;
    close: string;
  };
  obdModal: {
    title: string;
    subtitle: string;
    enableLabel: string;
    adapterLabel: string;
    connected: string;
    disconnected: string;
    coolant: string;
    battery: string;
    ecuSpeed: string;
    hybridSoc: string;
    evStatus: string;
    futureNote: string;
    safetyNote: string;
    close: string;
  };
  smartHomeModal: {
    title: string;
    subtitle: string;
    addNew: string;
    nameLabel: string;
    methodLabel: string;
    urlLabel: string;
    headersLabel: string;
    bodyLabel: string;
    testBtn: string;
    saveBtn: string;
    deleteBtn: string;
    close: string;
  };
  mileageModal: {
    title: string;
    subtitle: string;
    today: string;
    thisMonth: string;
    totalTrips: string;
    totalDistance: string;
    totalTime: string;
    webhookLabel: string;
    webhookPlaceholder: string;
    saveWebhook: string;
    testWebhook: string;
    synced: string;
    localOnly: string;
    exportCsv: string;
    clearAll: string;
    empty: string;
    close: string;
    cols: {
      date: string;
      route: string;
      coords: string;
      distance: string;
      duration: string;
      status: string;
    };
    csvHeaders: string[];
  };
  voiceModal: {
    title: string;
    subtitle: string;
    recordNew: string;
    stopRecording: string;
    empty: string;
    modeSpeech: string;
    modeSimulated: string;
    close: string;
  };
  breakMode: {
    badge: string;
    countdownNext: string;
    presetNext: string;
    preset15: string;
    preset30: string;
    brightness: string;
    resume: string;
  };
  splitScreen: {
    badge: string;
    ratio50: string;
    ratio60: string;
    swap: string;
    exit: string;
    mapsTitle: string;
    turnInstruction: string;
    turnDistance: string;
    upNext: string;
    playing: string;
    paused: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    toggleLabel: string;
    carSection: string;
    carYaris: string;
    carCross: string;
    sideLabel: string;
    sideRight: string;
    sideLeft: string;
    glassOpacity: string;
    speed: string;
    roadBend: string;
    autoCruise: string;
    heading: string;
    obdSection: string;
    obdConnected: string;
    coolant: string;
    hybridSoc: string;
    weatherLabel: string;
    weatherLive: string;
    weatherSunny: string;
    weatherRain: string;
    weatherPm25: string;
    actions: string;
    simTrip: string;
    simTripSub: string;
    simSplit: string;
    simSplitSub: string;
    noteWeb: string;
  };
  toasts: {
    tripSavedTitle: string;
    tripSavedDesc: (km: number, dest: string) => string;
    tripSimTitle: string;
    csvExportedTitle: string;
    csvExportedDesc: (count: number) => string;
    voiceSavedTitle: string;
    voiceFallbackTitle: string;
    voiceFallbackDesc: string;
    webhookSaved: string;
    webhookSynced: string;
    iotDone: (name: string) => string;
    placeSaved: (name: string) => string;
    weatherRefreshed: string;
    weatherFallback: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  th: {
    brandSubtitle: 'CarOps Preview • Toyota Yaris Cross HEV • Android 13 AI Box',
    gpsLive: 'GPS สด',
    gpsSim: 'โหมดจำลอง',
    themes: {
      sky: 'ท้องฟ้า',
      city: 'เมือง',
      mint: 'ภูเขา',
    },
    topBar: {
      mileage: 'ทริป',
      voiceNotes: 'โน้ตเสียง',
      breakMode: 'จอดรอ',
      simulator: 'จำลองรถ',
      obd2: 'OBD2',
      smartHome: 'บ้าน/IoT',
    },
    telemetry: {
      speedUnit: 'กม./ชม.',
      heading: 'เข็มทิศ',
      tripDistance: 'ระยะทริป',
      tripTime: 'เวลาทริป',
      endTrip: 'จบทริป',
      standby: 'จอดนิ่ง',
      cruise: 'กำลังขับขี่',
      overspeed: 'ใช้ความเร็วสูง',
      careStripPrefix: 'ดูแลรถ:',
    },
    weather: {
      title: 'สภาพอากาศ & PM2.5',
      feelsLike: 'รู้สึกเหมือน',
      rainChance: 'โอกาสฝนตก',
      pm25: 'ฝุ่น PM2.5',
      sourceApi: 'Open-Meteo',
      sourceFallback: 'ออฟไลน์',
      sourceSimulated: 'จำลอง',
      refresh: 'อัปเดตสภาพอากาศ',
      cabinAlert: 'แนะนำเปิดโหมดหมุนเวียนอากาศในรถ',
      conditions: {
        clear: 'ท้องฟ้าแจ่มใส',
        partlyCloudy: 'มีเมฆบางส่วน',
        cloudy: 'มีเมฆมาก',
        rain: 'ฝนตก',
        storm: 'พายุฝนฟ้าคะนอง',
        haze: 'ฝุ่นหมอกหนา',
      },
      aqi: {
        good: 'ดีมาก',
        moderate: 'ปานกลาง',
        sensitive: 'เริ่มมีผล',
        high: 'อันตราย',
      },
    },
    appointment: {
      title: 'นัดหมายถัดไป',
      sourceBadge: 'Google Calendar',
      navigateNow: 'นำทางไปเลย',
      eta: 'ถึงใน',
      km: 'กม.',
      min: 'นาที',
      startsIn: 'อีก {m} นาที',
      startsInHr: 'อีก {h} ชม. {m} นาที',
      started: 'ถึงเวลานัดแล้ว',
      tags: {
        site: 'ไซต์งาน',
        client: 'พบลูกค้า',
        warehouse: 'คลังสินค้า',
        audit: 'ตรวจสาขา',
      },
    },
    quickLaunch: {
      savedPlaces: 'สถานที่ประจำ One-Tap (กดดินสอเพื่อแก้ / เปิด Split Screen)',
      editPlace: 'แก้ไขสถานที่',
      smartHomeTitle: 'Smart Home / IoT Webhook',
      manageWebhooks: 'จัดการ',
      appsTitle: 'ทางลัดแอป & แบ่งจอ',
      splitScreen: 'แบ่ง 2 หน้าจอ',
      splitScreenSub: 'Maps + Media',
      voiceTitle: 'Voice Note',
      voiceIdle: 'แตะเพื่อพูดบันทึกงานด่วน',
      voiceListening: 'กำลังฟังเสียง...',
      voiceSimulated: 'จำลองการอัดเสียง...',
      voiceTapStop: 'แตะอีกครั้งเพื่อบันทึก',
      mapsOnly: 'Maps อย่างเดียว',
      companions: {
        none: 'ไม่เปิดคู่',
        spotify: 'Spotify',
        youtube: 'YouTube',
        ytmusic: 'YT Music',
      },
    },
    quickPlaceModal: {
      title: 'ตั้งค่าสถานที่ประจำ (Quick Place)',
      subtitle: 'กำหนดพิกัด lat,lng หรือชื่อสถานที่ พร้อมแอปสื่อคู่หูสำหรับ Auto Split Screen',
      nameLabel: 'ชื่อสถานที่',
      queryLabel: 'พิกัด (lat,lng) หรือชื่อค้นหา',
      companionLabel: 'แอปสื่อคู่หู (เปิดคู่ใน Split Screen)',
      autoSplitLabel: 'เปิดแบบแบ่งจอ (Google Maps + แอปสื่อ) อัตโนมัติ',
      save: 'บันทึก',
      reset: 'รีเซ็ตค่าเริ่มต้น',
      close: 'ปิด',
    },
    obdModal: {
      title: 'OBD2 Bluetooth (ELM327) — Yaris Cross HEV',
      subtitle: 'อ่านค่าจากรถแบบ Read-only ปลอดภัย ไม่ส่งคำสั่งควบคุมรถ และไม่รบกวนความเร็วจาก GPS',
      enableLabel: 'เปิดเชื่อมต่อ OBD2',
      adapterLabel: 'อุปกรณ์ Bluetooth ที่จับคู่',
      connected: 'เชื่อมต่อแล้ว',
      disconnected: 'ไม่ได้เชื่อมต่อ',
      coolant: 'อุณหภูมิน้ำหล่อเย็น (PID 0105)',
      battery: 'แรงดันแบต 12V (ATRV / PID 0142)',
      ecuSpeed: 'ความเร็ว ECU (PID 010D)',
      hybridSoc: 'แบตไฮบริด SOC (เผื่อ PID อนาคต)',
      evStatus: 'สถานะ EV / ICE (จำลอง Preview)',
      futureNote: 'โครงสร้างโค้ดรองรับการเพิ่ม Mode 21/22 PID สำหรับแบตไฮบริด Toyota HEV ในอนาคต',
      safetyNote: 'โหมดจำลองบนเว็บ — ไม่รบกวนความเร็ว GPS เดิม',
      close: 'ปิด',
    },
    smartHomeModal: {
      title: 'จัดการปุ่ม Smart Home / IoT Webhooks',
      subtitle: 'สั่งเปิดประตูรั้วบ้าน แอร์บ้าน หรือไฟโรงรถ ด้วย HTTP GET/POST จากในรถ',
      addNew: '+ เพิ่มปุ่มใหม่',
      nameLabel: 'ชื่อปุ่ม',
      methodLabel: 'HTTP Method',
      urlLabel: 'URL',
      headersLabel: 'Headers (ไม่บังคับ)',
      bodyLabel: 'Body สำหรับ POST',
      testBtn: 'ทดสอบยิง',
      saveBtn: 'บันทึก',
      deleteBtn: 'ลบ',
      close: 'ปิด',
    },
    mileageModal: {
      title: 'บันทึกทริปและระยะทางทำงาน (Trip Logger)',
      subtitle: 'บันทึกอัตโนมัติลง localStorage พร้อม Export CSV และซิงก์ Webhook เข้า Google Sheets / Supabase',
      today: 'วันนี้',
      thisMonth: 'เดือนนี้',
      totalTrips: 'รวมทั้งหมด',
      totalDistance: 'ระยะทางรวม',
      totalTime: 'เวลารวม',
      webhookLabel: 'Trip Webhook URL (Google Sheets Apps Script / Supabase)',
      webhookPlaceholder: 'https://script.google.com/macros/s/.../exec',
      saveWebhook: 'บันทึก URL',
      testWebhook: 'ทดสอบ POST JSON',
      synced: 'ซิงก์แล้ว',
      localOnly: 'ในเครื่อง',
      exportCsv: 'Export CSV',
      clearAll: 'ล้างประวัติ',
      empty: 'ยังไม่มีประวัติการขับขี่',
      close: 'ปิด',
      cols: {
        date: 'วันที่ / เวลา',
        route: 'ต้นทาง → ปลายทาง',
        coords: 'พิกัดเริ่ม → จบ',
        distance: 'ระยะทาง',
        duration: 'เวลา',
        status: 'Webhook',
      },
      csvHeaders: ['วันที่', 'เริ่ม', 'จบ', 'ต้นทาง', 'ปลายทาง', 'พิกัดเริ่ม', 'พิกัดจบ', 'ระยะทาง (กม.)', 'เวลา', 'ซิงก์แล้ว'],
    },
    voiceModal: {
      title: 'โน้ตเสียงระหว่างขับ (Voice Notes)',
      subtitle: 'บันทึกงานด่วนด้วยเสียงขณะเดินทาง',
      recordNew: 'อัดเสียงเพิ่ม',
      stopRecording: 'หยุดและบันทึก',
      empty: 'ยังไม่มีบันทึกเสียง',
      modeSpeech: 'Speech API',
      modeSimulated: 'จำลองเสียง',
      close: 'ปิด',
    },
    breakMode: {
      badge: 'BREAK MODE • โหมดจอดรอ',
      countdownNext: 'นับถอยหลังก่อนถึงนัดหมายถัดไป',
      presetNext: 'นัดถัดไป',
      preset15: 'พัก 15 นาที',
      preset30: 'พัก 30 นาที',
      brightness: 'ความสว่างหน้าจอ',
      resume: 'แตะเพื่อกลับสู่หน้าหลัก Dashboard',
    },
    splitScreen: {
      badge: 'จำลองแบ่งจอ Android 13 AI Box (CarOps Split Mode)',
      ratio50: '50 / 50',
      ratio60: '60 / 40',
      swap: 'สลับฝั่ง',
      exit: 'ออกจากโหมดแบ่งจอ',
      mapsTitle: 'Google Maps • นำทางสด',
      turnInstruction: 'เลี้ยวขวาเข้าถนนสาทรใต้',
      turnDistance: 'อีก 450 ม.',
      upNext: 'คิวเล่นถัดไป',
      playing: 'กำลังเล่น',
      paused: 'หยุดชั่วคราว',
    },
    simulator: {
      title: 'Simulator & CarOps Settings',
      subtitle: 'ลองปรับทุกอย่างเสมือนอยู่บนจอ Toyota Yaris Cross HEV',
      toggleLabel: 'SIM',
      carSection: 'รถของฉัน (ธีมถนนของฉัน)',
      carYaris: 'Yaris Cross',
      carCross: 'Cross',
      sideLabel: 'ฝั่งพวงมาลัย',
      sideRight: 'ขวา (RHD)',
      sideLeft: 'ซ้าย (LHD)',
      glassOpacity: 'ความทึบกระจกการ์ด',
      speed: 'ความเร็วจำลอง (GPS)',
      roadBend: 'ความโค้งถนน / พวงมาลัย',
      autoCruise: 'Auto Demo',
      heading: 'ทิศทางเข็มทิศ',
      obdSection: 'OBD2 ELM327 (Yaris Cross HEV)',
      obdConnected: 'จำลองเชื่อมต่อ OBD2',
      coolant: 'น้ำหล่อเย็น (PID 0105)',
      hybridSoc: 'แบตไฮบริด SOC (%)',
      weatherLabel: 'สลับสถานการณ์อากาศ',
      weatherLive: 'API สด',
      weatherSunny: 'แดดออก',
      weatherRain: 'ฝนตก 80%',
      weatherPm25: 'PM2.5 สูง',
      actions: 'จำลองเหตุการณ์',
      simTrip: 'จำลองขับจบ 1 ทริป',
      simTripSub: 'เพิ่มเข้า Trip Logger + ทริกเกอร์ Webhook',
      simSplit: 'จำลองแบ่งจอ 2 แอป',
      simSplitSub: 'เปิด Google Maps + สื่อคู่หู',
      noteWeb: 'จำลองหน้าเว็บก่อนนำโค้ดชุดเดียวกันไปติดตั้งบน Android 13 AI Box',
    },
    toasts: {
      tripSavedTitle: 'บันทึกทริปสำเร็จ',
      tripSavedDesc: (km, dest) => `ระยะทาง ${km.toFixed(1)} กม. • ปลายทาง ${dest}`,
      tripSimTitle: 'จำลองจบทริป + บันทึกแล้ว',
      csvExportedTitle: 'ส่งออก CSV เรียบร้อย',
      csvExportedDesc: (count) => `ดาวน์โหลดประวัติ ${count} ทริป (UTF-8 สำหรับ Excel)`,
      voiceSavedTitle: 'บันทึกโน้ตเสียงแล้ว',
      voiceFallbackTitle: 'สลับเป็นโหมดจำลองการอัดเสียง',
      voiceFallbackDesc: 'เบราว์เซอร์นี้ไม่รองรับไมค์/Speech API จึงจำลองการถอดข้อความให้แทน',
      webhookSaved: 'บันทึก Trip Webhook URL แล้ว',
      webhookSynced: 'ส่งข้อมูล JSON เข้า Webhook สำเร็จ (HTTP 200)',
      iotDone: (name) => `ส่งคำสั่งสำเร็จ: ${name}`,
      placeSaved: (name) => `บันทึกสถานที่ประจำ "${name}" แล้ว`,
      weatherRefreshed: 'อัปเดตข้อมูลสภาพอากาศแล้ว',
      weatherFallback: 'เชื่อมต่อ Open-Meteo ไม่ได้ — ใช้ข้อมูลสำรอง',
    },
  },
  en: {
    brandSubtitle: 'CarOps Preview • Toyota Yaris Cross HEV • Android 13 AI Box',
    gpsLive: 'GPS Live',
    gpsSim: 'Simulator',
    themes: {
      sky: 'Sky',
      city: 'City',
      mint: 'Mountain',
    },
    topBar: {
      mileage: 'Trips',
      voiceNotes: 'Notes',
      breakMode: 'Break',
      simulator: 'Simulator',
      obd2: 'OBD2',
      smartHome: 'IoT',
    },
    telemetry: {
      speedUnit: 'km/h',
      heading: 'Heading',
      tripDistance: 'Trip Dist',
      tripTime: 'Trip Time',
      endTrip: 'End Trip',
      standby: 'Parked',
      cruise: 'Cruising',
      overspeed: 'High Speed',
      careStripPrefix: 'Car care:',
    },
    weather: {
      title: 'Weather & PM2.5',
      feelsLike: 'Feels like',
      rainChance: 'Rain Chance',
      pm25: 'PM2.5 Dust',
      sourceApi: 'Open-Meteo',
      sourceFallback: 'Offline',
      sourceSimulated: 'Simulated',
      refresh: 'Refresh weather',
      cabinAlert: 'Switch cabin A/C to recirculation mode',
      conditions: {
        clear: 'Clear Sky',
        partlyCloudy: 'Partly Cloudy',
        cloudy: 'Overcast',
        rain: 'Rain',
        storm: 'Thunderstorm',
        haze: 'Heavy Haze',
      },
      aqi: {
        good: 'Good',
        moderate: 'Moderate',
        sensitive: 'Unhealthy*',
        high: 'Hazardous',
      },
    },
    appointment: {
      title: 'Next Appointment',
      sourceBadge: 'Google Calendar',
      navigateNow: 'Navigate Now',
      eta: 'ETA',
      km: 'km',
      min: 'min',
      startsIn: 'In {m} min',
      startsInHr: 'In {h}h {m}m',
      started: 'Starting now',
      tags: {
        site: 'Job Site',
        client: 'Client',
        warehouse: 'Warehouse',
        audit: 'Site Audit',
      },
    },
    quickLaunch: {
      savedPlaces: 'One-Tap Quick Places (Pencil to edit / Auto Split Screen)',
      editPlace: 'Edit place',
      smartHomeTitle: 'Smart Home / IoT Webhooks',
      manageWebhooks: 'Manage',
      appsTitle: 'Apps & Split Screen',
      splitScreen: 'Split Screen',
      splitScreenSub: 'Maps + Media',
      voiceTitle: 'Voice Note',
      voiceIdle: 'Tap to dictate a quick note',
      voiceListening: 'Listening...',
      voiceSimulated: 'Simulated capture...',
      voiceTapStop: 'Tap to stop & save',
      mapsOnly: 'Maps only',
      companions: {
        none: 'None',
        spotify: 'Spotify',
        youtube: 'YouTube',
        ytmusic: 'YT Music',
      },
    },
    quickPlaceModal: {
      title: 'Edit Quick Place',
      subtitle: 'Set lat,lng or place name and companion media app for automatic Split Screen',
      nameLabel: 'Place name',
      queryLabel: 'Coordinates (lat,lng) or search name',
      companionLabel: 'Companion media app (Split Screen)',
      autoSplitLabel: 'Auto-open in Split Screen (Maps + Media)',
      save: 'Save',
      reset: 'Reset Defaults',
      close: 'Close',
    },
    obdModal: {
      title: 'OBD2 Bluetooth (ELM327) — Yaris Cross HEV',
      subtitle: 'Read-only adapter telemetry. Never writes ECU commands or overrides GPS speed.',
      enableLabel: 'Enable OBD2 Reader',
      adapterLabel: 'Paired Bluetooth Adapter',
      connected: 'Connected',
      disconnected: 'Disconnected',
      coolant: 'Coolant Temp (PID 0105)',
      battery: '12V Battery (ATRV / PID 0142)',
      ecuSpeed: 'ECU Speed (PID 010D)',
      hybridSoc: 'Hybrid Battery SOC (Future PID)',
      evStatus: 'EV / ICE State (Preview)',
      futureNote: 'Structured for future Toyota HEV Mode 21/22 PIDs once verified on vehicle ECU.',
      safetyNote: 'Browser simulation mode — GPS speed remains independent.',
      close: 'Close',
    },
    smartHomeModal: {
      title: 'Smart Home / IoT Webhooks',
      subtitle: 'Trigger gate, home A/C or garage lights via HTTP GET/POST from your dashboard',
      addNew: '+ Add Button',
      nameLabel: 'Button label',
      methodLabel: 'HTTP Method',
      urlLabel: 'URL',
      headersLabel: 'Headers (optional)',
      bodyLabel: 'POST Body',
      testBtn: 'Test Fire',
      saveBtn: 'Save',
      deleteBtn: 'Delete',
      close: 'Close',
    },
    mileageModal: {
      title: 'Auto Trip Logger',
      subtitle: 'Saved locally in localStorage with UTF-8 CSV export and Google Sheets / Supabase Webhook POST',
      today: 'Today',
      thisMonth: 'This Month',
      totalTrips: 'Total Trips',
      totalDistance: 'Total Distance',
      totalTime: 'Drive Time',
      webhookLabel: 'Trip Webhook URL (Google Sheets Apps Script / Supabase)',
      webhookPlaceholder: 'https://script.google.com/macros/s/.../exec',
      saveWebhook: 'Save URL',
      testWebhook: 'Test POST JSON',
      synced: 'Synced',
      localOnly: 'Local',
      exportCsv: 'Export CSV',
      clearAll: 'Clear Log',
      empty: 'No trips recorded yet',
      close: 'Close',
      cols: {
        date: 'Date / Time',
        route: 'Origin → Destination',
        coords: 'Start → End Coords',
        distance: 'Distance',
        duration: 'Time',
        status: 'Webhook',
      },
      csvHeaders: ['Date', 'Start', 'End', 'Origin', 'Destination', 'Start Coords', 'End Coords', 'Distance (km)', 'Duration', 'Synced'],
    },
    voiceModal: {
      title: 'Driving Voice Notes',
      subtitle: 'Quick task notes captured hands-free while on the road',
      recordNew: 'Record Note',
      stopRecording: 'Stop & Save',
      empty: 'No voice notes yet',
      modeSpeech: 'Speech API',
      modeSimulated: 'Simulated',
      close: 'Close',
    },
    breakMode: {
      badge: 'BREAK MODE • STANDBY',
      countdownNext: 'Countdown to next appointment',
      presetNext: 'Next Event',
      preset15: '15m Break',
      preset30: '30m Break',
      brightness: 'Screen Brightness',
      resume: 'Tap to return to Dashboard',
    },
    splitScreen: {
      badge: 'Android 13 AI Box Split Screen Preview (CarOps Mode)',
      ratio50: '50 / 50',
      ratio60: '60 / 40',
      swap: 'Swap',
      exit: 'Exit Split Screen',
      mapsTitle: 'Google Maps • Live Nav',
      turnInstruction: 'Turn right onto South Sathorn Rd',
      turnDistance: '450 m',
      upNext: 'Up Next',
      playing: 'Playing',
      paused: 'Paused',
    },
    simulator: {
      title: 'Simulator & CarOps Settings',
      subtitle: 'Preview all Yaris Cross HEV features live in browser',
      toggleLabel: 'SIM',
      carSection: 'My Car (My Road theme)',
      carYaris: 'Yaris Cross',
      carCross: 'Cross',
      sideLabel: 'Driver side',
      sideRight: 'Right (RHD)',
      sideLeft: 'Left (LHD)',
      glassOpacity: 'Card glass opacity',
      speed: 'Simulated Speed (GPS)',
      roadBend: 'Road curve / steering',
      autoCruise: 'Auto Demo',
      heading: 'Compass Heading',
      obdSection: 'OBD2 ELM327 (Yaris Cross HEV)',
      obdConnected: 'Simulate OBD2 Connected',
      coolant: 'Coolant (PID 0105)',
      hybridSoc: 'Hybrid SOC (%)',
      weatherLabel: 'Weather Scenario',
      weatherLive: 'Live API',
      weatherSunny: 'Sunny',
      weatherRain: 'Rain 80%',
      weatherPm25: 'High PM2.5',
      actions: 'Quick Simulations',
      simTrip: 'Simulate 1 Completed Trip',
      simTripSub: 'Logs to Trip Logger + Webhook POST',
      simSplit: 'Simulate Split Screen',
      simSplitSub: 'Open Maps + companion media app',
      noteWeb: 'Interactive web preview before deploying to Android 13 AI Box.',
    },
    toasts: {
      tripSavedTitle: 'Trip Saved',
      tripSavedDesc: (km, dest) => `${km.toFixed(1)} km • Destination: ${dest}`,
      tripSimTitle: 'Simulated Trip Logged',
      csvExportedTitle: 'CSV Exported',
      csvExportedDesc: (count) => `Downloaded ${count} trip records (UTF-8 CSV)`,
      voiceSavedTitle: 'Voice Note Saved',
      voiceFallbackTitle: 'Using Simulated Voice Capture',
      voiceFallbackDesc: 'Web Speech API unavailable — generating a demo note.',
      webhookSaved: 'Trip Webhook URL saved',
      webhookSynced: 'Trip JSON posted to Webhook (HTTP 200)',
      iotDone: (name) => `Triggered: ${name}`,
      placeSaved: (name) => `Saved Quick Place "${name}"`,
      weatherRefreshed: 'Weather data updated',
      weatherFallback: 'Open-Meteo unreachable — showing fallback data',
    },
  },
};

const CARDINALS_EN = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const CARDINALS_TH = [
  'เหนือ',
  'ต.อ.เฉียงเหนือ',
  'ตะวันออก',
  'ต.อ.เฉียงใต้',
  'ใต้',
  'ต.ต.เฉียงใต้',
  'ตะวันตก',
  'ต.ต.เฉียงเหนือ',
];

export function getCardinalDirection(degrees: number, lang: Language): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return lang === 'th' ? CARDINALS_TH[idx] : CARDINALS_EN[idx];
}

export function getCardinalShort(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return CARDINALS_EN[idx];
}

export function formatDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

export function formatDurationShort(totalSeconds: number, lang: Language): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (lang === 'th') {
    if (h > 0) return `${h} ชม. ${m} น.`;
    return `${Math.max(1, m)} นาที`;
  }
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(1, m)}m`;
}
