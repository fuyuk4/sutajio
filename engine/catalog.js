// Visible, non-membership effects from libaudioengine-a98d56dfa8.
export const catalog = {
  "antiSqueal": {
    "name": "Feedback Killer",
    "params": [
      {
        "slug": "amount",
        "name": "Amount",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "autoFilter": {
    "name": "Auto Filter",
    "params": [
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 0.8,
        "minVal": 0.1,
        "maxVal": 10,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "frequency",
        "name": "Frequency",
        "defaultVal": 2000,
        "minVal": 20,
        "maxVal": 10000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "lfoDepth",
        "name": "LFO Depth",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "lfoRate",
        "name": "LFO Rate",
        "defaultVal": 3,
        "minVal": 0.1,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "resonance",
        "name": "Resonance",
        "defaultVal": 1,
        "minVal": 0.1,
        "maxVal": 20,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "sensitivity",
        "name": "Sensitivity",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 5,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "filterType",
        "name": "Filter Mode",
        "defaultVal": "lpf",
        "unit": "",
        "choices": [
          {
            "slug": "lpf",
            "name": "LPF"
          },
          {
            "slug": "bpf",
            "name": "BPF"
          },
          {
            "slug": "hpf",
            "name": "HPF"
          },
          {
            "slug": "brf",
            "name": "Notch"
          }
        ]
      },
      {
        "slug": "lfoRateUnitSelection",
        "name": "LFO Rate Units",
        "defaultVal": "syncLfoRate",
        "unit": "",
        "choices": [
          {
            "slug": "lfoRate",
            "name": "Hz"
          },
          {
            "slug": "syncLfoRate",
            "name": "beat"
          }
        ]
      },
      {
        "slug": "syncLfoRate",
        "name": "LFO Rate",
        "defaultVal": "eighthNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16 ·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8 ·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      }
    ]
  },
  "autoPan": {
    "name": "Auto Pan",
    "params": [
      {
        "slug": "rateHz",
        "name": "Rate",
        "defaultVal": 0.5,
        "minVal": 0.1,
        "maxVal": 11,
        "step": 0.01,
        "unit": "Hz"
      },
      {
        "slug": "spread",
        "name": "Spread",
        "defaultVal": 0.7,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "rateBeats",
        "name": "Rate",
        "defaultVal": "quarterNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      },
      {
        "slug": "rateUnitSelection",
        "name": "Rate Units",
        "defaultVal": "rateBeats",
        "unit": "",
        "choices": [
          {
            "slug": "rateHz",
            "name": "Hz"
          },
          {
            "slug": "rateBeats",
            "name": "beat"
          }
        ]
      }
    ]
  },
  "autoWah": {
    "name": "Auto Wah",
    "params": [
      {
        "slug": "depth",
        "name": "Depth",
        "defaultVal": 35,
        "minVal": 0,
        "maxVal": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "slug": "filter",
        "name": "Amount",
        "defaultVal": 50,
        "minVal": 0,
        "maxVal": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "slug": "outLevel",
        "name": "Volume",
        "defaultVal": 0,
        "minVal": -40,
        "maxVal": 12,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "release",
        "name": "Release",
        "defaultVal": 0.8,
        "minVal": 0.06,
        "maxVal": 1.5,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "sensitivity",
        "name": "Sensitivity",
        "defaultVal": 35,
        "minVal": 0,
        "maxVal": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "slug": "speed",
        "name": "Speed",
        "defaultVal": 9.936,
        "minVal": 0.3,
        "maxVal": 22.2,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "mode",
        "name": "Filter Mode",
        "defaultVal": "lpf",
        "unit": "",
        "choices": [
          {
            "slug": "lpf",
            "name": "LPF"
          },
          {
            "slug": "bpf",
            "name": "BPF"
          },
          {
            "slug": "hpf",
            "name": "HPF"
          }
        ]
      },
      {
        "slug": "polarity",
        "name": "Polarity",
        "defaultVal": "negative",
        "unit": "",
        "choices": [
          {
            "slug": "negative",
            "name": "Negative"
          },
          {
            "slug": "positive",
            "name": "Positive"
          }
        ]
      }
    ]
  },
  "backCompr": {
    "name": "FBK Compressor",
    "params": [
      {
        "slug": "attack",
        "name": "Attack",
        "defaultVal": 0.05,
        "minVal": 0.001,
        "maxVal": 0.2,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "makeupGain",
        "name": "Gain",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "ratio",
        "name": "Ratio",
        "defaultVal": 6,
        "minVal": 1,
        "maxVal": 20,
        "step": 0.1,
        "unit": ": 1"
      },
      {
        "slug": "release",
        "name": "Release",
        "defaultVal": 0.4,
        "minVal": 0.04,
        "maxVal": 4,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "threshold",
        "name": "Threshold",
        "defaultVal": 15,
        "minVal": -10,
        "maxVal": 40,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "beatSyncDelay2": {
    "name": "Filter Echo +",
    "params": [
      {
        "slug": "cutoff",
        "name": "Cutoff",
        "defaultVal": 12000,
        "minVal": 300,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "delayTime",
        "name": "Time",
        "defaultVal": 0.2,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.4,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "feedback",
        "name": "Feedback",
        "defaultVal": 0.204,
        "minVal": 0,
        "maxVal": 0.85,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "delayUnitSelection",
        "name": "Delay Units",
        "defaultVal": "syncDelay",
        "unit": "",
        "choices": [
          {
            "slug": "delayTime",
            "name": "ms"
          },
          {
            "slug": "syncDelay",
            "name": "beat"
          }
        ]
      },
      {
        "slug": "syncDelay",
        "name": "Time",
        "defaultVal": "quarterNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16 ·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8 ·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      }
    ]
  },
  "bigMuffPi": {
    "name": "Puff Pie",
    "params": [
      {
        "slug": "drive",
        "name": "Sustain",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 6.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mid",
        "name": "Tone",
        "defaultVal": 3.7,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "bitBandit": {
    "name": "Bit Bandit",
    "params": [
      {
        "slug": "clipperMix",
        "name": "Clipper",
        "defaultVal": 0.65,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "crush",
        "name": "Crush",
        "defaultVal": 12,
        "minVal": 2,
        "maxVal": 16,
        "step": 1,
        "unit": "bits"
      },
      {
        "slug": "effectMix",
        "name": "Mix",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "fidelity",
        "name": "Fidelity",
        "defaultVal": -20,
        "minVal": -20,
        "maxVal": 20,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "inputGain",
        "name": "Input",
        "defaultVal": 0,
        "minVal": -20,
        "maxVal": 20,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "outputGain",
        "name": "Output",
        "defaultVal": -6,
        "minVal": -20,
        "maxVal": 20,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "emulation",
        "name": "Smoothing",
        "defaultVal": "true",
        "unit": "",
        "choices": [
          {
            "slug": "true",
            "name": "On"
          },
          {
            "slug": "false",
            "name": "Off"
          }
        ]
      }
    ]
  },
  "bossBD2": {
    "name": "Delta Driver",
    "params": [
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 5.2,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mid",
        "name": "Tone",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "bossCE5": {
    "name": "Chorus Ensemble",
    "params": [
      {
        "slug": "depth",
        "name": "Depth",
        "defaultVal": 4,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "high",
        "name": "Treble",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "low",
        "name": "Bass",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "speed",
        "name": "Speed",
        "defaultVal": 1.0090000000000001,
        "minVal": 0.25,
        "maxVal": 3.7,
        "step": 0.1,
        "unit": "Hz"
      },
      {
        "slug": "wet",
        "name": "Amount",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "bossGE7": {
    "name": "Graphic EQ",
    "params": [
      {
        "slug": "gainAt100Hz",
        "name": "100 Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "gainAt1600Hz",
        "name": "1.6k Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "gainAt200Hz",
        "name": "200 Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "gainAt3200Hz",
        "name": "3.2k Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "gainAt400Hz",
        "name": "400 Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "gainAt6400Hz",
        "name": "6.4k Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "gainAt800Hz",
        "name": "800 Hz",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "level",
        "name": "Level",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "bossMT2": {
    "name": "House of Metal",
    "params": [
      {
        "slug": "bass",
        "name": "Bass",
        "defaultVal": 3.8000000000000003,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "drive",
        "name": "Distortion",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 7,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "treble",
        "name": "Treble",
        "defaultVal": 5.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "bossVB2": {
    "name": "VibeToo",
    "params": [
      {
        "slug": "amount",
        "name": "Depth",
        "defaultVal": 30,
        "minVal": 0,
        "maxVal": 100,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "speed",
        "name": "Speed",
        "defaultVal": 3.1700000000000004,
        "minVal": 0.2,
        "maxVal": 20,
        "step": 0.1,
        "unit": "Hz"
      }
    ]
  },
  "cabinet": {
    "name": "Guitar Cab",
    "params": [
      {
        "slug": "irType",
        "name": "Cabinet",
        "defaultVal": "2x12Celestion",
        "unit": "",
        "choices": [
          {
            "slug": "twinCab",
            "name": "Twin Cab"
          },
          {
            "slug": "2x12Celestion",
            "name": "2x12 UK-C"
          },
          {
            "slug": "1x12TweedDeluxe",
            "name": "1x12 T-Deluxe"
          },
          {
            "slug": "1x12JensenAlnico",
            "name": "1x12 J-Alnico"
          },
          {
            "slug": "2x12Roland",
            "name": "2x12 Superclean"
          },
          {
            "slug": "orangeClassicShort",
            "name": "Classic Brit"
          },
          {
            "slug": "bassman30Short",
            "name": "Classic American"
          },
          {
            "slug": "ampegAxisShort",
            "name": "8x10 American"
          },
          {
            "slug": "mesaCabShort",
            "name": "Cali Cab"
          },
          {
            "slug": "tweedCabShort",
            "name": "Vintage Tweed"
          }
        ]
      }
    ]
  },
  "chorus": {
    "name": "ST Chorus",
    "params": [
      {
        "slug": "depth",
        "name": "Depth",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "rate",
        "name": "Speed",
        "defaultVal": 0.4643984379003458,
        "minVal": 0.01,
        "maxVal": 6,
        "step": 0.1,
        "unit": "Hz"
      }
    ]
  },
  "compander": {
    "name": "Compander",
    "params": [
      {
        "slug": "comprThreshold",
        "name": "Compress",
        "defaultVal": -18,
        "minVal": -30,
        "maxVal": 40,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "expThreshold",
        "name": "Expand",
        "defaultVal": -40,
        "minVal": -90,
        "maxVal": -30,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "makeupGain",
        "name": "Makeup Gain",
        "defaultVal": 3,
        "minVal": -20,
        "maxVal": 20,
        "step": 0.01,
        "unit": "dB"
      },
      {
        "slug": "mode",
        "name": "Mode",
        "defaultVal": "dynamic",
        "unit": "",
        "choices": [
          {
            "slug": "brokenSpeaker",
            "name": "Broken Speaker"
          },
          {
            "slug": "subtleClean",
            "name": "Subtle Clean"
          },
          {
            "slug": "dynamic",
            "name": "Dynamic"
          },
          {
            "slug": "compressedGater",
            "name": "Compressed Gater"
          }
        ]
      }
    ]
  },
  "compr1176": {
    "name": "BL 1176",
    "params": [
      {
        "slug": "attack",
        "name": "Attack",
        "defaultVal": 1.2000000000000002,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "gain",
        "name": "Input",
        "defaultVal": 10,
        "minVal": 0,
        "maxVal": 20,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "makeup",
        "name": "Output",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "release",
        "name": "Release",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "ratio",
        "name": "Ratio",
        "defaultVal": "12",
        "unit": "",
        "choices": [
          {
            "slug": "4",
            "name": "4: 1"
          },
          {
            "slug": "8",
            "name": "8: 1"
          },
          {
            "slug": "12",
            "name": "12: 1"
          },
          {
            "slug": "20",
            "name": "20: 1"
          },
          {
            "slug": "all",
            "name": "All"
          }
        ]
      }
    ]
  },
  "compressor": {
    "name": "DIGI Comp",
    "params": [
      {
        "slug": "attack",
        "name": "Attack",
        "defaultVal": 0.018,
        "minVal": 0.001,
        "maxVal": 1,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "knee",
        "name": "Knee",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 20,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "ratio",
        "name": "Ratio",
        "defaultVal": 12.100000000000001,
        "minVal": 1,
        "maxVal": 20,
        "step": 0.1,
        "unit": ": 1"
      },
      {
        "slug": "release",
        "name": "Release",
        "defaultVal": 0.222,
        "minVal": 0.001,
        "maxVal": 1,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "threshold",
        "name": "Threshold",
        "defaultVal": -17.5,
        "minVal": -60,
        "maxVal": 0,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "ddelay": {
    "name": "D-Delay",
    "params": [
      {
        "slug": "dry",
        "name": "Dry Level",
        "defaultVal": 100,
        "minVal": 0,
        "maxVal": 100,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "hpf",
        "name": "High Pass",
        "defaultVal": 1200,
        "minVal": 50,
        "maxVal": 1200,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 0,
        "minVal": -12,
        "maxVal": 12,
        "step": 1,
        "unit": "dB"
      },
      {
        "slug": "lpf",
        "name": "Low Pass",
        "defaultVal": 6500,
        "minVal": 1200,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "regen",
        "name": "Feedback",
        "defaultVal": 25,
        "minVal": 0,
        "maxVal": 100,
        "step": 1,
        "unit": "%"
      },
      {
        "slug": "time",
        "name": "Time",
        "defaultVal": 1,
        "minVal": 0.01,
        "maxVal": 2.6,
        "step": 0.001,
        "unit": "Hz"
      },
      {
        "slug": "wet",
        "name": "Wet Level",
        "defaultVal": 20,
        "minVal": 0,
        "maxVal": 100,
        "step": 1,
        "unit": ""
      }
    ]
  },
  "ddelayPlus2": {
    "name": "D-Delay +",
    "params": [
      {
        "slug": "delayTimeMsec",
        "name": "Time",
        "defaultVal": 0.45000000000000007,
        "minVal": 0.01,
        "maxVal": 2.6,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "dry",
        "name": "Dry",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "feedback",
        "name": "Feedback",
        "defaultVal": 0.1,
        "minVal": 0,
        "maxVal": 0.5,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "hpf",
        "name": "High Pass",
        "defaultVal": 50,
        "minVal": 50,
        "maxVal": 1200,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 0,
        "minVal": -12,
        "maxVal": 12,
        "step": 1,
        "unit": "dB"
      },
      {
        "slug": "lpf",
        "name": "Low Pass",
        "defaultVal": 16000,
        "minVal": 1200,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "spread",
        "name": "Spread",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "wet",
        "name": "Wet",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "delayTimeBeats",
        "name": "Time",
        "defaultVal": "quarterNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16 ·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8 ·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "dottedQuarterNote",
            "name": "1/4 ·"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      },
      {
        "slug": "delayUnitSelection",
        "name": "Delay Units",
        "defaultVal": "delayTimeBeats",
        "unit": "",
        "choices": [
          {
            "slug": "delayTimeMsec",
            "name": "ms"
          },
          {
            "slug": "delayTimeBeats",
            "name": "beat"
          }
        ]
      }
    ]
  },
  "deEsser": {
    "name": "DeEsser",
    "params": [
      {
        "slug": "frequency",
        "name": "Frequency",
        "defaultVal": 9000,
        "minVal": 1000,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "threshold",
        "name": "Threshold",
        "defaultVal": -19,
        "minVal": -40,
        "maxVal": 0,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "dimensionD": {
    "name": "Dimension B",
    "params": [
      {
        "slug": "preset",
        "name": "Preset",
        "defaultVal": "01",
        "unit": "",
        "choices": [
          {
            "slug": "01",
            "name": "01"
          },
          {
            "slug": "02",
            "name": "02"
          },
          {
            "slug": "03",
            "name": "03"
          },
          {
            "slug": "04",
            "name": "04"
          }
        ]
      }
    ]
  },
  "ehSmallStone": {
    "name": "Little Rock",
    "params": [
      {
        "slug": "speed",
        "name": "Speed",
        "defaultVal": 3.962,
        "minVal": 0.2,
        "maxVal": 20,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "resonance",
        "name": "Resonance",
        "defaultVal": "high",
        "unit": "",
        "choices": [
          {
            "slug": "high",
            "name": "High"
          },
          {
            "slug": "low",
            "name": "Low"
          }
        ]
      }
    ]
  },
  "enhancer": {
    "name": "Vocal Enhancer",
    "params": [
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "mode",
        "name": "Mode",
        "defaultVal": "warm",
        "unit": "",
        "choices": [
          {
            "slug": "warm",
            "name": "Warm"
          },
          {
            "slug": "standard",
            "name": "Standard"
          },
          {
            "slug": "modern",
            "name": "Modern"
          },
          {
            "slug": "general",
            "name": "General"
          }
        ]
      }
    ]
  },
  "exciter": {
    "name": "Exciter",
    "params": [
      {
        "slug": "harmonics",
        "name": "Harmonics",
        "defaultVal": 50,
        "minVal": 0,
        "maxVal": 100,
        "step": 0.1,
        "unit": "%"
      },
      {
        "slug": "mix",
        "name": "Mix",
        "defaultVal": 0,
        "minVal": -30,
        "maxVal": 0,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "threshold",
        "name": "Threshold",
        "defaultVal": -5,
        "minVal": -30,
        "maxVal": 0,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "tune",
        "name": "Tune",
        "defaultVal": 3500,
        "minVal": 1000,
        "maxVal": 7000,
        "step": 1,
        "unit": "Hz"
      }
    ]
  },
  "expGate": {
    "name": "Noise Gate",
    "params": [
      {
        "slug": "attack",
        "name": "Attack",
        "defaultVal": 0.005,
        "minVal": 0.001,
        "maxVal": 0.15,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "release",
        "name": "Release",
        "defaultVal": 0.2,
        "minVal": 0.1,
        "maxVal": 0.8,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "threshold",
        "name": "Threshold",
        "defaultVal": -30,
        "minVal": -72,
        "maxVal": -18,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "filter": {
    "name": "Multi Filter",
    "params": [
      {
        "slug": "frequency",
        "name": "Frequency",
        "defaultVal": 8000,
        "minVal": 30,
        "maxVal": 12000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "gain",
        "name": "Gain",
        "defaultVal": 0,
        "minVal": -20,
        "maxVal": 20,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "q",
        "name": "Resonance",
        "defaultVal": 2,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "filterType",
        "name": "Filter",
        "defaultVal": "lowpass",
        "unit": "",
        "choices": [
          {
            "slug": "lowpass",
            "name": "Lowpass"
          },
          {
            "slug": "highpass",
            "name": "Highpass"
          },
          {
            "slug": "bandpass",
            "name": "Bandpass"
          },
          {
            "slug": "lowshelf",
            "name": "Lowshelf"
          },
          {
            "slug": "highshelf",
            "name": "Highshelf"
          },
          {
            "slug": "peaking",
            "name": "Peaking"
          },
          {
            "slug": "notch",
            "name": "Notch"
          },
          {
            "slug": "allpass",
            "name": "Allpass"
          }
        ]
      }
    ]
  },
  "fuzzFace": {
    "name": "Buzz Face",
    "params": [
      {
        "slug": "drive",
        "name": "Fuzz",
        "defaultVal": 7,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 6.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "gain2": {
    "name": "Gain",
    "params": [
      {
        "slug": "gain",
        "name": "Gain",
        "defaultVal": 0,
        "minVal": -60,
        "maxVal": 60,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "genericAmp": {
    "name": "Multi Amp Pro",
    "params": [
      {
        "slug": "bass",
        "name": "Bass",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 4,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mid",
        "name": "Mid",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "presence",
        "name": "Presence",
        "defaultVal": 4,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "treble",
        "name": "Treble",
        "defaultVal": 4.800000000000001,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "volume",
        "name": "Volume",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "staticModel",
        "name": "Model",
        "defaultVal": "fenderTwin",
        "unit": "",
        "choices": [
          {
            "slug": "fenderBassman",
            "name": "Classic Bassman"
          },
          {
            "slug": "mesaDualRectCH1",
            "name": "M-Dual Rect Ch1"
          },
          {
            "slug": "mesaDualRectCH2",
            "name": "M-Dual Rect Ch2"
          },
          {
            "slug": "mesaDualRectCH3",
            "name": "M-Dual Rect Ch3"
          },
          {
            "slug": "fenderTwin",
            "name": "Classic Twin"
          },
          {
            "slug": "fireballClean",
            "name": "Fire Clean"
          },
          {
            "slug": "fireballDist",
            "name": "Fire Dirty"
          },
          {
            "slug": "hiwatt100",
            "name": "BL-Watt 100"
          },
          {
            "slug": "jcm800",
            "name": "BLE800"
          },
          {
            "slug": "jcm900A",
            "name": "BLE900A"
          },
          {
            "slug": "jcm900B",
            "name": "BLE900B"
          },
          {
            "slug": "jtm45",
            "name": "BLE45"
          },
          {
            "slug": "orangeGraphic120",
            "name": "Brit Graphic 120"
          },
          {
            "slug": "peavy5150",
            "name": "Mississippi 5150"
          },
          {
            "slug": "rolandJC120",
            "name": "Jazz J120"
          },
          {
            "slug": "soldanox88rA",
            "name": "Bold 88RA"
          },
          {
            "slug": "soldanox88rB",
            "name": "Bold 88RB"
          },
          {
            "slug": "soldanox88rC",
            "name": "Bold 88RC"
          },
          {
            "slug": "mesaCaliber50Lead",
            "name": "Caliber 50 Lead"
          },
          {
            "slug": "mesaCaliber50Clean",
            "name": "Caliber 50 Clean"
          },
          {
            "slug": "voxAC30",
            "name": "Brit 30"
          },
          {
            "slug": "bognerXtcCH1Mode1",
            "name": "XTC Ch. 1 M1"
          },
          {
            "slug": "bognerXtcCH1Mode2",
            "name": "XTC Ch. 1 M2"
          },
          {
            "slug": "bognerXtcCH2ModePlexi",
            "name": "XTC Ch. 1 Plexi"
          },
          {
            "slug": "bognerXtcCH2ModeNormal",
            "name": "XTC Ch. 2 Norm"
          },
          {
            "slug": "bognerXtcCH2ModeStructure",
            "name": "XTC Ch. 2 Struct"
          },
          {
            "slug": "bognerXtcCH3ModePlexi",
            "name": "XTC Ch. 3 Plexi"
          },
          {
            "slug": "bognerXtcCH3ModeNormal",
            "name": "XTC Ch. 3 Norm"
          },
          {
            "slug": "bognerXtcCH3ModeStructure",
            "name": "XTC Ch. 3 Struct"
          }
        ]
      }
    ]
  },
  "guitarAmp": {
    "name": "Guitar Amp",
    "params": [
      {
        "slug": "bass",
        "name": "Bass",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "master",
        "name": "Volume",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mid",
        "name": "Mid",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "presence",
        "name": "Presence",
        "defaultVal": 5.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "treble",
        "name": "Treble",
        "defaultVal": 5.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "irType",
        "name": "Cabinet",
        "defaultVal": "orangeClassicShort",
        "unit": "",
        "choices": [
          {
            "slug": "orangeClassicShort",
            "name": "Classic Brit"
          },
          {
            "slug": "mesaCabShort",
            "name": "Cali Cab"
          },
          {
            "slug": "bassman30Short",
            "name": "Classic American"
          },
          {
            "slug": "tweedCabShort",
            "name": "Vintage Tweed"
          }
        ]
      }
    ]
  },
  "guitarCab": {
    "name": "Multi Cab Pro",
    "params": [
      {
        "slug": "cabModel",
        "name": "Cabinet",
        "defaultVal": "2x12Jenson",
        "unit": "",
        "choices": [
          {
            "slug": "2x12Jenson",
            "name": "2x12 J-Standard"
          },
          {
            "slug": "4x12MesaBoogie",
            "name": "4x12 M-Groove"
          },
          {
            "slug": "4x12CelestionVintage30",
            "name": "4x12 UK-C Vintage 30"
          },
          {
            "slug": "1x10Celestion",
            "name": "1x10 UK-C"
          },
          {
            "slug": "1x12Celestion",
            "name": "1x12 UK-C"
          },
          {
            "slug": "4x12EnglXXL",
            "name": "4x12 Brit XXL"
          },
          {
            "slug": "2x12Celestion",
            "name": "2x12 UK-C"
          },
          {
            "slug": "2x12Roland",
            "name": "2x12 Superclean"
          },
          {
            "slug": "4x12EVH",
            "name": "4x12 EVH-BL"
          },
          {
            "slug": "4x10JensonVintage",
            "name": "4x10 J-Vintage"
          },
          {
            "slug": "8x10Ampeg",
            "name": "8x10 Bass King"
          },
          {
            "slug": "1x12JensonAlnico",
            "name": "1x12 J-Alnico"
          },
          {
            "slug": "2x12Soldano",
            "name": "2x12 Seattle SP"
          },
          {
            "slug": "1x12TweedDeluxe",
            "name": "1x12 American Deluxe"
          }
        ]
      },
      {
        "slug": "micModel",
        "name": "Mic",
        "defaultVal": "shureSM57",
        "unit": "",
        "choices": [
          {
            "slug": "akg414",
            "name": "Austrian 414"
          },
          {
            "slug": "electrovoiceRE20",
            "name": "Electro-V 20"
          },
          {
            "slug": "shureSM57",
            "name": "BL57"
          },
          {
            "slug": "neumannU87",
            "name": "BL87"
          },
          {
            "slug": "royer121",
            "name": "BL121"
          }
        ]
      },
      {
        "slug": "micPosition",
        "name": "Mic Placement",
        "defaultVal": "onAxis",
        "unit": "",
        "choices": [
          {
            "slug": "onAxis",
            "name": "On Axis"
          },
          {
            "slug": "offAxis",
            "name": "Off Axis"
          },
          {
            "slug": "far",
            "name": "Far"
          }
        ]
      }
    ]
  },
  "la2aCompr": {
    "name": "TecLab BA-2A",
    "params": [
      {
        "slug": "makeupGain",
        "name": "Gain",
        "defaultVal": 3,
        "minVal": -15,
        "maxVal": 15,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "threshold",
        "name": "Squeeze",
        "defaultVal": 25,
        "minVal": -10,
        "maxVal": 40,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "mode",
        "name": "Mode",
        "defaultVal": "compress",
        "unit": "",
        "choices": [
          {
            "slug": "limit",
            "name": "Limit"
          },
          {
            "slug": "compress",
            "name": "Compress"
          }
        ]
      }
    ]
  },
  "lofi": {
    "name": "Bitcrusher",
    "params": [
      {
        "slug": "bitDepth",
        "name": "Bits",
        "defaultVal": 16,
        "minVal": 1,
        "maxVal": 16,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "downsample",
        "name": "Intensity",
        "defaultVal": 13.412344438055841,
        "minVal": 1,
        "maxVal": 200,
        "step": 1,
        "unit": "x"
      },
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.7,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      }
    ]
  },
  "masteringLimiter": {
    "name": "Vintage Limiter",
    "params": [
      {
        "slug": "attack",
        "name": "Attack",
        "defaultVal": 0.001,
        "minVal": 0.0005,
        "maxVal": 0.001,
        "step": 0.01,
        "unit": "s"
      },
      {
        "slug": "enhance",
        "name": "Enhance",
        "defaultVal": 0,
        "minVal": -8,
        "maxVal": 8,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "gain",
        "name": "Gain",
        "defaultVal": 0,
        "minVal": -18,
        "maxVal": 18,
        "step": 0.01,
        "unit": "dB"
      },
      {
        "slug": "masterLevel",
        "name": "Volume",
        "defaultVal": 0,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.01,
        "unit": "dB"
      },
      {
        "slug": "release",
        "name": "Release",
        "defaultVal": 0.5003000000000001,
        "minVal": 0.05,
        "maxVal": 1,
        "step": 0.01,
        "unit": "s"
      },
      {
        "slug": "softKnee",
        "name": "Knee",
        "defaultVal": -5,
        "minVal": -15,
        "maxVal": 0,
        "step": 0.01,
        "unit": ""
      }
    ]
  },
  "multiShifter": {
    "name": "Multi Shifter",
    "params": [
      {
        "slug": "dry",
        "name": "Dry",
        "defaultVal": 0.7,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "fifthDown",
        "name": "Fifth Down",
        "defaultVal": 0.6,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "fifthUp",
        "name": "Fifth Up",
        "defaultVal": 0,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "fourthDown",
        "name": "Fourth Down",
        "defaultVal": 0,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "fourthUp",
        "name": "Fourth Up",
        "defaultVal": 0.3,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "octaveDown",
        "name": "Octave Down",
        "defaultVal": 0.3,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "octaveUp",
        "name": "Octave Up",
        "defaultVal": 0,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "inputType",
        "name": "Input Type",
        "defaultVal": "vocal",
        "unit": "",
        "choices": [
          {
            "slug": "general",
            "name": "General"
          },
          {
            "slug": "vocal",
            "name": "Vocal"
          },
          {
            "slug": "percussion",
            "name": "Percussion"
          }
        ]
      }
    ]
  },
  "mxrDistortion": {
    "name": "Distortion++",
    "params": [
      {
        "slug": "drive",
        "name": "Distortion",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 5.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "mxrPhase90": {
    "name": "Phase 72",
    "params": [
      {
        "slug": "speed",
        "name": "Speed",
        "defaultVal": 7.922000000000001,
        "minVal": 0.2,
        "maxVal": 20,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "octaver": {
    "name": "Dual Octaver",
    "params": [
      {
        "slug": "dry",
        "name": "Mix",
        "defaultVal": 10,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "oct1",
        "name": "Low Octave",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "oct2",
        "name": "Sub Octave",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "tone",
        "name": "Tone",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "overdrive": {
    "name": "BL Driver",
    "params": [
      {
        "slug": "amount",
        "name": "Drive",
        "defaultVal": 3.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "outputGain",
        "name": "Volume",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "tone",
        "name": "Tone",
        "defaultVal": 1800,
        "minVal": 250,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      }
    ]
  },
  "phaser": {
    "name": "Phase 45",
    "params": [
      {
        "slug": "rate",
        "name": "Speed",
        "defaultVal": 0.395093143412729,
        "minVal": 0.01,
        "maxVal": 8,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "pingpongDelay": {
    "name": "Ping Pong Delay",
    "params": [
      {
        "slug": "cutoff",
        "name": "Cutoff",
        "defaultVal": 9000,
        "minVal": 300,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "delayOffsetSec",
        "name": "Right Delay",
        "defaultVal": 0.35,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "delayTimeSec",
        "name": "Left Delay",
        "defaultVal": 0.7,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.7,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "feedback",
        "name": "Feedback",
        "defaultVal": 0.34,
        "minVal": 0,
        "maxVal": 0.85,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "spread",
        "name": "Spread",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "delayOffsetBeats",
        "name": "Right Delay",
        "defaultVal": "quarterNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      },
      {
        "slug": "delayOffsetUnitSelection",
        "name": "Right Delay Units",
        "defaultVal": "delayOffsetBeats",
        "unit": "",
        "choices": [
          {
            "slug": "delayOffsetSec",
            "name": "ms"
          },
          {
            "slug": "delayOffsetBeats",
            "name": "beat"
          }
        ]
      },
      {
        "slug": "delayTimeBeats",
        "name": "Left Delay",
        "defaultVal": "quarterNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      },
      {
        "slug": "delayUnitSelection",
        "name": "Left Delay Units",
        "defaultVal": "delayTimeBeats",
        "unit": "",
        "choices": [
          {
            "slug": "delayTimeSec",
            "name": "ms"
          },
          {
            "slug": "delayTimeBeats",
            "name": "beat"
          }
        ]
      }
    ]
  },
  "pitchShifter": {
    "name": "Pitch Shifter",
    "params": [
      {
        "slug": "mix",
        "name": "Mix",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "shift",
        "name": "Shift",
        "defaultVal": -5,
        "minVal": -12,
        "maxVal": 12,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "inputType",
        "name": "Input Type",
        "defaultVal": "vocal",
        "unit": "",
        "choices": [
          {
            "slug": "general",
            "name": "General"
          },
          {
            "slug": "vocal",
            "name": "Vocal"
          },
          {
            "slug": "percussion",
            "name": "Percussion"
          }
        ]
      }
    ]
  },
  "proCoRat": {
    "name": "Mouse Pro",
    "params": [
      {
        "slug": "drive",
        "name": "Distortion",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mid",
        "name": "Filter",
        "defaultVal": 4.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "pumper_v3": {
    "name": "Pumper",
    "params": [
      {
        "slug": "amount",
        "name": "Amount",
        "defaultVal": 0.5,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "phase",
        "name": "Phase",
        "defaultVal": 18,
        "minVal": -180,
        "maxVal": 180,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "period",
        "name": "Time",
        "defaultVal": "quarterNote",
        "unit": "beat",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16 ·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8 ·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "dottedQuarterNote",
            "name": "1/4 ·"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      }
    ]
  },
  "reverbHybrid": {
    "name": "Space Maker",
    "params": [
      {
        "slug": "dampening",
        "name": "Dampening",
        "defaultVal": 7500,
        "minVal": 250,
        "maxVal": 16000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.1,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "roomSize",
        "name": "Size",
        "defaultVal": 8,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "spread",
        "name": "Width",
        "defaultVal": 3,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "irType",
        "name": "Type",
        "defaultVal": "basic",
        "unit": "",
        "choices": [
          {
            "slug": "basic",
            "name": "Basic"
          },
          {
            "slug": "roomShort",
            "name": "Room"
          },
          {
            "slug": "chamberShort",
            "name": "Chamber"
          },
          {
            "slug": "smallAmbienceShort",
            "name": "Small Ambience"
          },
          {
            "slug": "mediumAmbienceShort",
            "name": "Medium Ambience"
          },
          {
            "slug": "largeHallShort",
            "name": "Large Hall"
          },
          {
            "slug": "smallHallShort",
            "name": "Small Hall"
          },
          {
            "slug": "churchShort",
            "name": "Church"
          },
          {
            "slug": "longPlateShort",
            "name": "Long Plate"
          }
        ]
      }
    ]
  },
  "reverser": {
    "name": "Reverser",
    "params": [
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.61,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "intervalTimeSec",
        "name": "Time",
        "defaultVal": 0.4499528793847513,
        "minVal": 0.05,
        "maxVal": 2.5,
        "step": 1,
        "unit": "s"
      },
      {
        "slug": "intervalTimeBeats",
        "name": "Time",
        "defaultVal": "eighthNote",
        "unit": "",
        "choices": [
          {
            "slug": "sixteenthNoteTriplet",
            "name": "1/16T"
          },
          {
            "slug": "sixteenthNote",
            "name": "1/16"
          },
          {
            "slug": "dottedSixteenthNote",
            "name": "1/16 ·"
          },
          {
            "slug": "eighthNoteTriplet",
            "name": "1/8T"
          },
          {
            "slug": "eighthNote",
            "name": "1/8"
          },
          {
            "slug": "dottedEighthNote",
            "name": "1/8 ·"
          },
          {
            "slug": "quarterNoteTriplet",
            "name": "1/4T"
          },
          {
            "slug": "quarterNote",
            "name": "1/4"
          },
          {
            "slug": "halfNote",
            "name": "1/2"
          }
        ]
      },
      {
        "slug": "intervalUnitSelection",
        "name": "Interval Units",
        "defaultVal": "intervalTimeBeats",
        "unit": "",
        "choices": [
          {
            "slug": "intervalTimeSec",
            "name": "ms"
          },
          {
            "slug": "intervalTimeBeats",
            "name": "beat"
          }
        ]
      }
    ]
  },
  "rossCompr": {
    "name": "GTR Squeeze",
    "params": [
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": -12,
        "minVal": -24,
        "maxVal": 0,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "sustain",
        "name": "Sustain",
        "defaultVal": 24,
        "minVal": 0,
        "maxVal": 24,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "simpleStudioReverb": {
    "name": "Studio Reverb",
    "params": [
      {
        "slug": "color",
        "name": "Tone",
        "defaultVal": 9,
        "minVal": 0,
        "maxVal": 10,
        "step": 1,
        "unit": "unknown"
      },
      {
        "slug": "mix",
        "name": "Mix",
        "defaultVal": 5,
        "minVal": 0,
        "maxVal": 10,
        "step": 1,
        "unit": "unknown"
      },
      {
        "slug": "size",
        "name": "Size",
        "defaultVal": 2.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 1,
        "unit": "unknown"
      }
    ]
  },
  "springReverb2": {
    "name": "Spring Reverb",
    "params": [
      {
        "slug": "intensity",
        "name": "Amount",
        "defaultVal": 20,
        "minVal": 0,
        "maxVal": 100,
        "step": 0.1,
        "unit": "%"
      },
      {
        "slug": "mode",
        "name": "Type",
        "defaultVal": "medium",
        "unit": "",
        "choices": [
          {
            "slug": "medium",
            "name": "American"
          },
          {
            "slug": "long",
            "name": "UK"
          }
        ]
      }
    ]
  },
  "stereoSpreader": {
    "name": "Stereowise",
    "params": [
      {
        "slug": "lowerIntensity",
        "name": "Low",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "upperFrequency",
        "name": "Spread",
        "defaultVal": 1025.7227679827301,
        "minVal": 20,
        "maxVal": 20000,
        "step": 0.1,
        "unit": "Hz"
      },
      {
        "slug": "upperIntensity",
        "name": "High",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      }
    ]
  },
  "tapeSimulator": {
    "name": "Tape Simulator",
    "params": [
      {
        "slug": "bias",
        "name": "Bias",
        "defaultVal": 80,
        "minVal": 0,
        "maxVal": 100,
        "step": 0.1,
        "unit": "%"
      },
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 8.1,
        "minVal": 0,
        "maxVal": 18,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": -1,
        "minVal": -15,
        "maxVal": 15,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "speed",
        "name": "Speed",
        "defaultVal": 12.969999999999999,
        "minVal": 3.8,
        "maxVal": 30,
        "step": 0.1,
        "unit": "Hz"
      },
      {
        "slug": "wow",
        "name": "Flutter",
        "defaultVal": 30,
        "minVal": 0,
        "maxVal": 100,
        "step": 0.1,
        "unit": "%"
      }
    ]
  },
  "threeBandEq": {
    "name": "EQ3-M",
    "params": [
      {
        "slug": "highGain",
        "name": "High",
        "defaultVal": 0,
        "minVal": -30,
        "maxVal": 30,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "lowGain",
        "name": "Low",
        "defaultVal": 0,
        "minVal": -30,
        "maxVal": 30,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "midFreq",
        "name": "Mid Sweep",
        "defaultVal": 5000,
        "minVal": 100,
        "maxVal": 8000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "midGain",
        "name": "Mid",
        "defaultVal": 0,
        "minVal": -30,
        "maxVal": 30,
        "step": 0.1,
        "unit": "dB"
      }
    ]
  },
  "threeBandEq2": {
    "name": "EZ EQ",
    "params": [
      {
        "slug": "hpfFreq",
        "name": "High Pass",
        "defaultVal": 80,
        "minVal": 20,
        "maxVal": 10000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "lpfFreq",
        "name": "Low Pass",
        "defaultVal": 7000,
        "minVal": 20,
        "maxVal": 10000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "peakFreq",
        "name": "Frequency",
        "defaultVal": 5000,
        "minVal": 20,
        "maxVal": 10000,
        "step": 1,
        "unit": "Hz"
      },
      {
        "slug": "peakGain",
        "name": "Gain",
        "defaultVal": 1,
        "minVal": -96,
        "maxVal": 48,
        "step": 0.1,
        "unit": "dB"
      },
      {
        "slug": "peakQ",
        "name": "Width",
        "defaultVal": 3,
        "minVal": 0.5,
        "maxVal": 10,
        "step": 0.01,
        "unit": ""
      }
    ]
  },
  "tremolo": {
    "name": "ST Tremolo",
    "params": [
      {
        "slug": "depth",
        "name": "Depth",
        "defaultVal": 0.7,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "rate",
        "name": "Speed",
        "defaultVal": 4.003992523337889,
        "minVal": 0.1,
        "maxVal": 11,
        "step": 0.1,
        "unit": "Hz"
      },
      {
        "slug": "spread",
        "name": "Spread",
        "defaultVal": 36,
        "minVal": 0,
        "maxVal": 180,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "tubeScreamer": {
    "name": "Fuzz Screamer",
    "params": [
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 4.7,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "tone",
        "name": "Tone",
        "defaultVal": 6.5,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mode",
        "name": "Mode",
        "defaultVal": "overdrive",
        "unit": "",
        "choices": [
          {
            "slug": "overdrive",
            "name": "Overdrive"
          },
          {
            "slug": "fuzz",
            "name": "Fuzz"
          }
        ]
      }
    ]
  },
  "tubeScreamer2": {
    "name": "Valve Screamer",
    "params": [
      {
        "slug": "drive",
        "name": "Drive",
        "defaultVal": 7,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "level",
        "name": "Volume",
        "defaultVal": 7,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      },
      {
        "slug": "mid",
        "name": "Tone",
        "defaultVal": 6,
        "minVal": 0,
        "maxVal": 10,
        "step": 0.1,
        "unit": ""
      }
    ]
  },
  "univerb": {
    "name": "Univerb",
    "params": [
      {
        "slug": "dryWetMix",
        "name": "Mix",
        "defaultVal": 0.35,
        "minVal": 0,
        "maxVal": 1,
        "step": 1,
        "unit": ""
      },
      {
        "slug": "irType",
        "name": "Type",
        "defaultVal": "womensInstitute",
        "unit": "",
        "choices": [
          {
            "slug": "atriumADED",
            "name": "Atrium"
          },
          {
            "slug": "classroom",
            "name": "Classroom"
          },
          {
            "slug": "collegeStairwell",
            "name": "Campus Steps"
          },
          {
            "slug": "drumBooth2",
            "name": "Rhythm Chamber"
          },
          {
            "slug": "hallADED",
            "name": "Innovation Hall"
          },
          {
            "slug": "hotelHall",
            "name": "Dorm Hall"
          },
          {
            "slug": "studentUnionStairwellTop",
            "name": "Union Stairwell"
          },
          {
            "slug": "womensInstitute",
            "name": "Women's Institute"
          }
        ]
      }
    ]
  },
  "vocalDoubler": {
    "name": "Vocal Doubler",
    "params": [
      {
        "slug": "depth",
        "name": "Depth",
        "defaultVal": 0.25,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      },
      {
        "slug": "spread",
        "name": "Spread",
        "defaultVal": 1,
        "minVal": 0,
        "maxVal": 1,
        "step": 0.01,
        "unit": ""
      }
    ]
  }
}

// Non-membership presets whose entire chain is in the bundled catalog.
export const studioPresets = {
  "Eazy M Octaver": [
    {
      "type": "bl:expGate",
      "bypass": false,
      "params": {
        "attack": 0.005,
        "release": 0.151,
        "threshold": -37.9
      }
    },
    {
      "type": "bl:octaver",
      "bypass": false,
      "params": {
        "dry": 10,
        "oct1": 1.4000000000000001,
        "oct2": 0,
        "tone": 2.7
      }
    },
    {
      "type": "bl:la2aCompr",
      "bypass": false,
      "params": {
        "makeupGain": 11.7,
        "threshold": 24.5,
        "mode": 1
      }
    },
    {
      "type": "bl:bossGE7",
      "bypass": false,
      "params": {
        "gainAt100Hz": 1,
        "gainAt1600Hz": 1,
        "gainAt200Hz": 1,
        "gainAt3200Hz": 2,
        "gainAt400Hz": -1,
        "gainAt6400Hz": -2,
        "gainAt800Hz": 0,
        "level": 0
      }
    },
    {
      "type": "bl:deEsser",
      "bypass": false,
      "params": {
        "frequency": 7250,
        "threshold": -6.300000000000001
      }
    },
    {
      "type": "bl:beatSyncDelay2",
      "bypass": false,
      "params": {
        "cutoff": 1666,
        "delayTime": 0.037,
        "dryWetMix": 0.15,
        "feedback": 0.102,
        "delayUnitSelection": 0,
        "syncDelay": 6
      }
    },
    {
      "type": "bl:reverbHybrid",
      "bypass": false,
      "params": {
        "dampening": 16000,
        "dryWetMix": 0.03,
        "roomSize": 6.5,
        "spread": 5.9,
        "irType": 5
      }
    }
  ],
  "Post Tone": [
    {
      "type": "bl:expGate",
      "bypass": false,
      "params": {
        "attack": 0.02,
        "release": 0.2,
        "threshold": -44
      }
    },
    {
      "type": "bl:la2aCompr",
      "bypass": false,
      "params": {
        "makeupGain": 6,
        "threshold": 23.5,
        "mode": 1
      }
    },
    {
      "type": "bl:dimensionD",
      "bypass": false,
      "params": {
        "preset": 0
      }
    },
    {
      "type": "bl:overdrive",
      "bypass": false,
      "params": {
        "amount": 0.5,
        "outputGain": 4.5,
        "tone": 9205
      }
    },
    {
      "type": "bl:deEsser",
      "bypass": false,
      "params": {
        "frequency": 11000,
        "threshold": -27.5
      }
    },
    {
      "type": "bl:bossGE7",
      "bypass": false,
      "params": {
        "gainAt100Hz": 0,
        "gainAt1600Hz": 5,
        "gainAt200Hz": 3,
        "gainAt3200Hz": 0,
        "gainAt400Hz": -5,
        "gainAt6400Hz": 0,
        "gainAt800Hz": 3,
        "level": 0
      }
    },
    {
      "type": "bl:simpleStudioReverb",
      "bypass": false,
      "params": {
        "color": 2.4,
        "mix": 1.2,
        "size": 1.4000000000000001
      }
    }
  ],
  "Punchy Rap": [
    {
      "type": "bl:backCompr",
      "bypass": false,
      "params": {
        "attack": 0.018,
        "makeupGain": 6,
        "ratio": 5.7,
        "release": 0.751,
        "threshold": 9.5
      }
    },
    {
      "type": "bl:expGate",
      "bypass": false,
      "params": {
        "attack": 0.03,
        "release": 0.49,
        "threshold": -40.6
      }
    }
  ],
  "Scotty Tone": [
    {
      "type": "bl:expGate",
      "bypass": false,
      "params": {
        "attack": 0.005,
        "release": 0.1,
        "threshold": -35.300000000000004
      }
    },
    {
      "type": "bl:deEsser",
      "bypass": false,
      "params": {
        "frequency": 7852,
        "threshold": -27.3
      }
    },
    {
      "type": "bl:la2aCompr",
      "bypass": false,
      "params": {
        "makeupGain": 2.099999999999998,
        "threshold": 8,
        "mode": 0
      }
    },
    {
      "type": "bl:bossGE7",
      "bypass": false,
      "params": {
        "gainAt100Hz": 2,
        "gainAt1600Hz": 2,
        "gainAt200Hz": 2,
        "gainAt3200Hz": 5,
        "gainAt400Hz": 3,
        "gainAt6400Hz": 3,
        "gainAt800Hz": -3,
        "level": 1
      }
    },
    {
      "type": "bl:dimensionD",
      "bypass": false,
      "params": {
        "preset": 2
      }
    },
    {
      "type": "bl:ddelay",
      "bypass": false,
      "params": {
        "dry": 100,
        "hpf": 500,
        "level": 0,
        "lpf": 2000,
        "regen": 35,
        "time": 0.081,
        "wet": 7
      }
    },
    {
      "type": "bl:simpleStudioReverb",
      "bypass": false,
      "params": {
        "color": 2.9,
        "mix": 1.1,
        "size": 2.4
      }
    }
  ]
}
