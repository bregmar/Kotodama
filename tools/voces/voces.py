import sys, os, subprocess, numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(__file__))
from synth import Voice, render, master, SR

# Cada personaje: voz + guion por momento.
# Momentos: elige (lo eligen), gana, feliz (gana monedas), pierde, enojo, auch (golpe/susto), wow (sorpresa), objeto, goshuin, festeja
P = {}

P['kitsune'] = (Voice(f0=540, fs=1.45, tilt=.9, breath=.06, vib=(6.5, .3), bright=1.1), {
    'elige': 'kon:.16:0>3 ~:.05 kon:.3:5>9',
    'gana': 'kyu:.11:4>9 kyu:.11:6>11 ~:.04 kyuun:.42:9>14',
    'feliz': 'kyu:.18:5>10',
    'pierde': 'kuu:.38:5>1 ~:.04 un:.45:1>-4',
    'enojo': 'gu:.07:-2>-1 ru:.07:-2>-1 ru:.07:-2>-1 kya:.2:4>2',
    'auch': 'kyan:.22:12>6',
    'wow': 'o:.12:0>0 kon:.3:2>9',
    'objeto': 'kon:.13:4>7 kon:.13:7>11 kyu:.25:11>14',
    'goshuin': 'koo:.3:0>4 oon:.5:4>7@.85',
    'festeja': 'kyu:.09:7>9 kyu:.09:9>11 kyu:.09:11>12 ~:.04 koon:.4:12>16',
})
P['komaa'] = (Voice(f0=300, fs=1.15, tilt=1.0, breath=.04, rough=.25, vib=(5, .25)), {
    'elige': 'aa:.3:0>5 ~:.05 gau:.3:5>2',
    'gana': 'wan:.16:3>6 wan:.16:5>8 ~:.04 aa:.42:8>12',
    'feliz': 'wan:.2:4>8',
    'pierde': 'aa:.3:3>0 un:.5:0>-5',
    'enojo': 'guu:.22:-3>-2 gau:.25:2>-1',
    'auch': 'gyan:.24:10>4',
    'wow': 'aa:.4:0>9',
    'objeto': 'a:.12:4>7 wan:.3:7>11',
    'goshuin': 'aa:.4:0>3 ~:.05 un:.4:3>0@.8',
    'festeja': 'wa:.1:5>7 wa:.1:7>9 wa:.1:9>10 ~:.04 aaa:.38:10>14',
})
P['komaun'] = (Voice(f0=255, fs=1.1, tilt=1.1, breath=.03, rough=.15, vib=(4.5, .25), nasal=1), {
    'elige': 'un:.25:0>3 ~:.06 un:.32:3>7',
    'gana': 'nn:.14:2>4 nn:.14:4>7 ~:.03 nnn:.45:7>11',
    'feliz': 'un:.24:3>7',
    'pierde': 'nnn:.4:2>-1 ~:.04 nn:.4:-1>-6',
    'enojo': 'mmm:.28:-3>-1 nn:.15:0>-3',
    'auch': 'mn:.2:9>4',
    'wow': 'mm:.12:0>0 nn:.32:1>8',
    'objeto': 'un:.13:3>5 un:.13:5>8 nn:.25:8>11',
    'goshuin': 'uun:.55:0>4@.85',
    'festeja': 'mm:.09:5>7 mm:.09:7>9 mm:.09:9>10 ~:.03 nnn:.38:10>14',
})
P['kappa'] = (Voice(f0=400, fs=1.3, tilt=1.0, breath=.05, rough=.3, vib=(7, .3)), {
    'elige': 'kwa:.17:2>5 ~:.04 kwa:.27:5>9',
    'gana': 'kwa:.12:4>7 kwa:.12:6>9 ~:.03 kwaa:.42:9>13',
    'feliz': 'kwa:.18:5>9',
    'pierde': 'kuu:.35:3>0 ~:.04 waa:.45:0>-5',
    'enojo': 'gwa:.11:-1>0 gwa:.11:-1>0 gwa:.2:0>-3',
    'auch': 'gya:.2:11>5',
    'wow': 'ku:.1:0>0 waa:.35:2>9',
    'objeto': 'kyu:.12:5>7 ri:.14:7>11 ~:.03 kwa:.25:11>13',
    'goshuin': 'kwaa:.45:2>5@.8 ~:.04 a:.3:5>3@.7',
    'festeja': 'ke:.08:7>9 ke:.08:9>10 ke:.08:10>12 ~:.03 kwaa:.38:12>16',
})
P['tengu'] = (Voice(f0=330, fs=1.2, tilt=.85, breath=.07, rough=.5, sub=.3, vib=(5, .2), bright=1.15), {
    'elige': 'kaa:.28:3>1 ~:.05 kaa:.3:5>2',
    'gana': 'yaa:.3:3>9 ~:.04 kaa:.16:8>9 kaa:.35:10>13',
    'feliz': 'kaa:.2:6>8',
    'pierde': 'kaa:.32:2>-2 ~:.05 aa:.45:-2>-7',
    'enojo': 'gaa:.3:-1>-3',
    'auch': 'gyaa:.22:11>5',
    'wow': 'ka:.12:0>0 aa:.35:2>9',
    'objeto': 'ka:.11:5>6 ka:.11:6>8 kaa:.3:9>12',
    'goshuin': 'haa:.4:3>5@.75 ~:.05 kaa:.35:5>2@.7',
    'festeja': 'ka:.08:7>8 ka:.08:8>9 ka:.08:9>10 ka:.08:10>11 ~:.04 kaa:.38:12>15',
})
P['raijin'] = (Voice(f0=185, fs=1.0, tilt=.9, breath=.05, rough=.35, sub=.25, vib=(5, .3), bright=1.1), {
    'elige': '#drum:.18 don:.22:0>3 ~:.04 #drum:.14 don:.3:3>7',
    'gana': 'ga:.1:5>7 ha:.12:7>8 ha:.12:6>7 ha:.35:8>3 #drum:.3',
    'feliz': 'uo:.3:3>9',
    'pierde': 'nuu:.4:2>-2 ~:.04 uu:.5:-2>-7',
    'enojo': 'guo:.38:-2>2@1',
    'auch': 'gu:.07:7>7 oo:.25:9>3',
    'wow': 'oo:.42:0>9',
    'objeto': '#drum:.15 don:.17:3>5 don:.32:6>10',
    'goshuin': 'uu:.25:0>2@.8 mu:.4:2>-1@.8 #drum:.3@.6',
    'festeja': '#drum:.14 #drum:.14 ga:.09:7>9 ha:.12:9>10 ha:.12:8>9 ha:.4:10>6',
})
P['neko'] = (Voice(f0=560, fs=1.5, tilt=.9, breath=.06, vib=(6, .35), bright=1.05), {
    'elige': 'nya:.17:3>7 ~:.04 nyaa:.35:7>11',
    'gana': 'nya:.1:5>8 nya:.1:7>10 ~:.03 nyaaan:.5:10>15',
    'feliz': 'nya:.2:6>10',
    'pierde': 'miaa:.45:4>0 ~:.04 uu:.45:0>-5',
    'enojo': '#hiss:.32 gya:.15:2>-1',
    'auch': 'mya:.2:12>6',
    'wow': 'nya:.38:0>9',
    'objeto': 'mi:.1:6>9 a:.15:9>11 ~:.03 nya:.25:11>14',
    'goshuin': 'nyaa:.4:2>6@.8 ~:.04 nn:.3:6>4@.7',
    'festeja': 'nya:.08:7>9 nya:.08:9>11 nya:.08:11>12 ~:.03 nyaaan:.42:12>16',
})
P['ryu'] = (Voice(f0=240, fs=1.15, tilt=.9, breath=.08, rough=.55, sub=.5, vib=(4.5, .35), bright=1.1), {
    'elige': 'gya:.18:2>6 ~:.03 oo:.35:6>3',
    'gana': 'gyao:.35:4>11 ~:.03 gyaoo:.45:9>14',
    'feliz': 'pyaa:.25:5>10',
    'pierde': 'kyuu:.4:4>0 ~:.04 uu:.5:0>-6',
    'enojo': 'gu:.08:-3>-3 ru:.08:-3>-3 ru:.08:-3>-3 gaa:.28:0>-4',
    'auch': 'gyaa:.22:10>4',
    'wow': 'o:.12:0>0 oo:.35:2>9',
    'objeto': 'pya:.13:5>8 pyaa:.3:8>12',
    'goshuin': 'oo:.35:0>4@.8 ~:.04 oon:.45:4>1@.75',
    'festeja': 'gya:.1:6>8 gya:.1:8>10 ~:.03 gyaooo:.5:10>15',
})
P['inoshishi'] = (Voice(f0=225, fs=1.1, tilt=1.0, breath=.06, rough=.45, sub=.35, vib=(5, .25), nasal=.6), {
    'elige': '#snort:.18 bu:.1:3>5 hi:.28:7>10',
    'gana': 'bu:.1:5>7 hi:.12:9>11 ~:.03 bu:.1:7>9 hii:.42:11>15 #snort:.2',
    'feliz': 'bu:.09:4>6 hi:.18:8>11',
    'pierde': 'bu:.15:2>1 hii:.45:2>-4 ~:.04 #snort:.25@.5',
    'enojo': '#snort:.25 fu:.12:-1>-1 go:.25:0>-3',
    'auch': 'pi:.2:13>7',
    'wow': 'bu:.1:0>1 hi:.35:3>10',
    'objeto': 'u:.1:4>5 ri:.1:6>8 ~:.02 bu:.08:8>9 hi:.28:10>13',
    'goshuin': 'buu:.35:0>3@.8 ~:.04 hii:.4:5>3@.75',
    'festeja': 'bu:.07:7>8 hi:.08:9>10 bu:.07:8>9 hi:.08:10>11 ~:.03 #snort:.12 uooo:.45:9>15',
})
P['zumian'] = (Voice(f0=285, fs=1.25, tilt=1.0, breath=.05, rough=.12, vib=(5.5, .3)), {
    'elige': 'do:.12:2>3 su:.12:3>4 ko:.12:5>6 i:.3:7>11',
    'gana': 'yo:.12:4>6 shaa:.42:7>13 ~:.04 #drum:.15@.6 do:.11:8>9 su:.1:9>10 ko:.1:10>11 i:.35:12>15',
    'feliz': 'yo:.1:4>6 i:.1:6>7 sho:.25:8>11',
    'pierde': 'u:.2:3>1 u:.22:1>-1 ~:.04 uuu:.5:-1>-6',
    'enojo': 'nu:.1:0>1 nuu:.35:1>-2',
    'auch': 'a:.08:11>11 ta:.25:10>5',
    'wow': 'o:.1:0>0 oo:.38:3>10',
    'objeto': 'hak:.1:4>5 ke:.1:6>7 yo:.1:7>8 i:.3:9>13',
    'goshuin': 'gotsu:.25:2>4@.85 aan:.45:5>2@.8 ~:.03 #drum:.25@.5',
    'festeja': 'no:.1:6>7 kot:.11:8>9 ta:.11:9>10 ~:.03 no:.1:10>11 kot:.1:11>12 taa:.42:12>16',
})
P['samurai'] = (Voice(f0=300, fs=1.22, tilt=.95, breath=.04, rough=.08, vib=(5.5, .25), bright=1.05), {
    'elige': 'i:.1:3>4 za:.12:4>6 ~:.04 mai:.14:6>8 ru:.3:8>10',
    'gana': 'kat:.13:5>7 ~:.03 taa:.45:9>14 ~:.04 ha:.1:10>10 ha:.3:11>9',
    'feliz': 'yo:.12:4>6 shi:.25:8>12',
    'pierde': 'mu:.2:3>2 ne:.2:2>0 nn:.5:0>-5',
    'enojo': 'nu:.1:0>1 uu:.3:1>-2',
    'auch': 'gu:.25:10>4',
    'wow': 'na:.1:0>2 ni:.35:3>11',
    'objeto': 'e:.1:5>7 i:.08:7>8 ~:.02 ya:.3:9>13',
    'goshuin': 'ka:.1:2>3 ta:.1:3>4 ji:.1:4>5 ke:.12:5>6 nai:.4:6>3@.85',
    'festeja': 'ei:.12:6>8 ~:.03 ei:.12:8>10 ~:.03 oo:.45:10>15',
})
P['geisha'] = (Voice(f0=430, fs=1.2, tilt=1.25, breath=.12, vib=(5.2, .3), bright=.9), {
    'elige': 'o:.12:3>4 o:.1:5>5 ki:.1:6>7 ni:.38:9>12',
    'gana': 'u:.1:7>8 fu:.11:9>10 fu:.11:10>11 ~:.04 ma:.12:10>11 aa:.45:12>15',
    'feliz': 'ma:.1:5>6 aa:.3:8>11',
    'pierde': 'a:.15:5>3 ra:.18:3>1 maa:.5:1>-4',
    'enojo': 'mo:.12:2>2 oo:.35:3>-1',
    'auch': 'ki:.07:12>12 aa:.25:12>7',
    'wow': 'a:.12:2>3 raa:.4:5>11',
    'objeto': 'u:.1:6>7 re:.1:7>8 shi:.1:9>10 i:.3:11>14',
    'goshuin': 'o:.12:3>4 o:.1:4>4 ki:.1:5>6 ni:.25:7>9 e:.35:6>3@.85',
    'festeja': 'u:.09:8>9 fu:.1:9>10 fu:.1:10>11 fu:.1:11>12 ~:.03 #sparkle:.3@.6',
})
P['grulla'] = (Voice(f0=880, fs=1.6, whistle=True, vib=(7, .4)), {
    'elige': '#flap:.2 ku:.15:0>4 ru:.3:5>9',
    'gana': '#trill:.35:1100>1600 ~:.03 kuu:.4:9>16',
    'feliz': '#trill:.25:1300>1700',
    'pierde': 'kuu:.4:5>0 ~:.04 uu:.5:0>-6',
    'enojo': 'ku:.1:0>0 ku:.1:0>0 kuu:.25:0>-4',
    'auch': '#chirp:.12:3200>1800 ~:.03 #flap:.2',
    'wow': 'ku:.1:0>0 uu:.32:3>12',
    'objeto': '#flap:.15 #chirp:.1:1500>2500 #chirp:.18:1800>3200',
    'goshuin': 'kuu:.45:0>5@.8 ~:.04 #trill:.4:1000>1250@.6',
    'festeja': '#flap:.18 #trill:.3:1200>1800 ~:.02 kuu:.35:10>16',
})
P['fenix'] = (Voice(f0=1200, fs=1.7, whistle=True, vib=(8, .35)), {
    'elige': '#chirp:.09:2200>3200 #chirp:.09:2400>3400 ~:.03 pyuu:.3:5>12 #sparkle:.3@.7',
    'gana': '#chirp:.08:2000>3000 #chirp:.08:2400>3400 #chirp:.08:2800>3800 ~:.02 pyuuu:.45:7>15 #sparkle:.35',
    'feliz': '#chirp:.12:2200>3600 #sparkle:.2@.6',
    'pierde': 'pyuu:.45:5>-3 ~:.03 piii:.4:-3>-8',
    'enojo': '#chirp:.06:3000>2400 #chirp:.06:3000>2400 #chirp:.06:3000>2400 pii:.2:2>-2',
    'auch': '#chirp:.18:4000>2000',
    'wow': 'pi:.08:0>0 yuu:.35:2>12',
    'objeto': '#chirp:.08:2000>3000 #chirp:.14:2500>4000 #sparkle:.25',
    'goshuin': 'pyuu:.5:0>7@.8 #sparkle:.4@.8',
    'festeja': '#trill:.3:2200>3000 #chirp:.08:2600>3600 #chirp:.08:2800>3800 #sparkle:.35',
})
P['kodama'] = (Voice(f0=620, fs=1.6, tilt=1.2, breath=.45, vib=(6, .2), bright=.85), {
    'elige': '#click:.25:4 ko:.12:3>5 ko:.25:6>9',
    'gana': '#click:.3:5 kya:.12:6>9 ~:.02 kyaa:.4:9>14 #click:.25:3',
    'feliz': '#click:.15:2 ku:.2:6>10',
    'pierde': 'kuu:.45:3>-2 ~:.03 #click:.4:2@.5',
    'enojo': '#click:.25:6 ku:.2:0>-3',
    'auch': '#click:.12:3 kyu:.18:10>5',
    'wow': '#click:.12:2 ko:.35:2>10',
    'objeto': '#click:.15:3 ka:.09:6>7 ra:.09:8>9 ka:.09:9>10 ra:.2:11>13',
    'goshuin': '#click:.2:3@.6 kooo:.5:2>6@.75',
    'festeja': '#click:.3:6 ka:.08:8>9 ra:.08:9>10 ka:.08:10>11 ra:.3:12>15',
})
P['buda'] = (Voice(f0=440, fs=1.5, tilt=1.15, breath=.06, vib=(5, .25), bright=.95), {
    'elige': '#bell:.2:1320@.7 a:.12:3>5 bu:.3:6>10',
    'gana': 'kya:.1:6>9 kya:.1:8>11 ~:.03 aa:.45:10>14 #bell:.4:1568@.7',
    'feliz': 'a:.08:5>7 bu:.22:7>11',
    'pierde': 'u:.2:4>2 ee:.5:2>-3',
    'enojo': 'mm:.12:0>0 bu:.25:1>-2',
    'auch': 'a:.08:10>10 u:.22:10>5',
    'wow': 'o:.38:0>10 #sparkle:.2@.5',
    'objeto': 'ba:.09:5>6 bu:.09:7>8 ~:.02 ba:.25:9>13 #sparkle:.2@.5',
    'goshuin': '#bell:.3:880@.8 nn:.2:2>3@.7 maa:.4:4>1@.75 #bell:.3:1320@.5',
    'festeja': 'kya:.08:8>9 ha:.08:9>10 ha:.08:10>11 ha:.08:11>12 #sparkle:.3 #bell:.3:1760@.5',
})
P['monje'] = (Voice(f0=135, fs=.98, tilt=1.05, breath=.06, vib=(4.5, .3)), {
    'elige': 'u:.1:2>3 mu:.35:4>1',
    'gana': 'ho:.13:5>6 ho:.13:4>5 hoo:.4:6>2 #bell:.4:660@.6',
    'feliz': 'u:.08:3>4 mu:.25:5>2',
    'pierde': 'ya:.14:3>2 re:.14:2>1 ya:.14:1>0 re:.4:0>-4',
    'enojo': 'ka:.1:2>2 aa:.3:4>-1',
    'auch': 'mu:.08:7>7 oo:.25:8>2',
    'wow': 'ho:.4:0>8',
    'objeto': 'a:.1:3>4 ri:.1:4>5 ga:.1:5>6 ta:.12:6>7 ya:.3:7>4',
    'goshuin': 'na:.18:0>0@.85 muu:.6:0>-1@.85 #bell:.45:440@.8',
    'festeja': 'ha:.11:5>6 ha:.11:4>5 ha:.11:5>6 hoo:.4:6>2',
})

if __name__ == '__main__':
    out = sys.argv[1]; only = sys.argv[2:] if len(sys.argv) > 2 else None
    for k, (V, ev) in P.items():
        if only and k not in only: continue
        os.makedirs(f'{out}/{k}', exist_ok=True)
        for e, sc in ev.items():
            y = master(render(V, sc), wet=.16 if V.whistle else .12)
            w = f'/tmp/vz_{k}_{e}.wav'; wavfile.write(w, SR, y)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-ar', '44100', '-b:a', '64k', f'{out}/{k}/{e}.mp3'], check=True)
        print(k, flush=True)
