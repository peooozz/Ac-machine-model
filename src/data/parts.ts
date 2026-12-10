export type Vec3 = [number, number, number];

export interface MotorPartData {
  id: string;
  code: string;
  subsystem: string;
  name: string;
  material: string;
  role: string;
  intuition: string;
  narration: string;
  keySpecLabel: string;
  keySpecValue: string;
  secondarySpecLabel: string;
  secondarySpecValue: string;
  physicsPrinciple: string;
  assembledPos: Vec3;
  explodedPos: Vec3;
  cameraPos: Vec3;
  cameraTarget: Vec3;
  highlightColor: string;
  /** Order along disassembly / guided tour sequence (1..11) */
  order: number;
  /** Mechanical disassembly window [start, end] across global explodeAmount 0..1 */
  explodeRange: [number, number];
  /** Whether cutaway clipping slices this outer/stator part open */
  cutawayAffected: boolean;
  /** Slight axial roll in exploded mode (radians) during initial unbolting */
  explodeSpin: number;
  /** Offset from part center for leader-line endpoint & <Html> label */
  labelOffset: Vec3;
}

/**
 * Canonical 15 kW, 4-pole, 400V/50Hz IE3 squirrel-cage induction motor parts.
 * Exploded coordinates span [-6.2 .. +6.6] along Z so the entire disassembly stays crisp
 * and comfortably framed in view without getting cut off at screen edges.
 */
export const MOTOR_PARTS: MotorPartData[] = [
  {
    id: 'stator-frame',
    code: 'SYS-01',
    subsystem: 'ENCLOSURE & THERMAL',
    name: 'Stator Frame',
    material: 'Sand-Cast Iron (EN-GJL-200)',
    role: 'Structural outer housing that anchors the core and dissipates thermal loss.',
    intuition: 'It acts as both the rigid mechanical spine of the motor and a cast radiator shell.',
    narration:
      'Think of the stator frame as the ribcage and radiator of the entire machine working as one casting. Molded from heavy grey cast iron, it holds the bearings and stator core in microscopic alignment while bolting rigidly to the machine bed. Those deep axial cooling fins dramatically expand outer surface area, letting forced air strip away internal heat before it ever reaches the copper windings.',
    keySpecLabel: 'Protection',
    keySpecValue: 'IP55 TEFC • Frame 160M',
    secondarySpecLabel: 'Mounting',
    secondarySpecValue: 'IEC B3 Foot • 21 Fins',
    physicsPrinciple: 'Forced Convection + Structural Rigidity',
    assembledPos: [0, 0, 0],
    explodedPos: [0, 0, -2.0],
    cameraPos: [4.2, 2.0, 2.5],
    cameraTarget: [0, 0, -2.0],
    highlightColor: '#d9ab73',
    order: 1,
    explodeRange: [0.74, 1.0],
    cutawayAffected: true,
    explodeSpin: 0,
    labelOffset: [0, 2.1, 0],
  },
  {
    id: 'stator-core',
    code: 'SYS-02',
    subsystem: 'MAGNETIC CIRCUIT',
    name: 'Stator Core',
    material: '0.5 mm M400-50A Silicon Steel',
    role: 'Laminated magnetic stack with 36 inner slots that channel alternating flux.',
    intuition: 'Stacking thin insulated sheets slices up eddy-current loops that would waste energy as heat.',
    narration:
      'Press-fitted tightly inside the frame sits the stator core, built from fifty-two wafer-thin silicon-steel laminations rather than one solid iron cylinder. Each half-millimeter sheet is coated with insulating varnish so circulating eddy currents cannot build up and bake the motor. Look closely along the inner bore: thirty-six precision teeth guide the magnetic flux cleanly across the air gap into the rotor.',
    keySpecLabel: 'Laminations',
    keySpecValue: '52 Sheets • 36 Slots',
    secondarySpecLabel: 'Steel Grade',
    secondarySpecValue: 'M400-50A Silicon Steel',
    physicsPrinciple: 'Eddy-Current Suppression + Flux Guidance',
    assembledPos: [0, 0, 0],
    explodedPos: [0, 0, -0.3],
    cameraPos: [3.9, 1.65, 3.8],
    cameraTarget: [0, 0, -0.3],
    highlightColor: '#e2c08d',
    order: 2,
    explodeRange: [0.7, 0.98],
    cutawayAffected: true,
    explodeSpin: 0.05,
    labelOffset: [0, -1.95, 0],
  },
  {
    id: 'stator-windings',
    code: 'SYS-03',
    subsystem: 'ELECTROMAGNETIC EXCITATION',
    name: 'Stator Windings',
    material: 'Class F Enamelled Copper (155°C)',
    role: 'Three-phase coils spaced 120° electrically apart to synthesize a rotating magnetic field.',
    intuition: 'Alternating currents in stationary copper produce an invisible spinning magnet with zero moving contacts.',
    narration:
      'Woven through those thirty-six stator slots are three independent copper coil groups—phases U, V, and W—insulated with cream Nomex slot liners. Because the three AC currents rise and fall one hundred and twenty degrees apart in time, their combined four-pole magnetic field sweeps effortlessly around the bore. Nothing in the stator moves at all, yet the magnetic poles chase each other in a continuous circle.',
    keySpecLabel: 'Winding',
    keySpecValue: '4-Pole • 18 Full-Pitch Coils',
    secondarySpecLabel: 'Insulation',
    secondarySpecValue: 'Class F + Nomex Liners',
    physicsPrinciple: 'Three-Phase Rotating MMF Synthesis',
    assembledPos: [0, 0, 0],
    explodedPos: [0, 0, 1.25],
    cameraPos: [3.9, 1.7, 5.2],
    cameraTarget: [0, 0, 1.25],
    highlightColor: '#c87a4b',
    order: 3,
    explodeRange: [0.62, 0.94],
    cutawayAffected: true,
    explodeSpin: -0.04,
    labelOffset: [0, 1.95, 0],
  },
  {
    id: 'rotor-core',
    code: 'SYS-04',
    subsystem: 'ROTATING MAGNETICS',
    name: 'Rotor Core',
    material: 'Laminated Electrical Steel',
    role: 'Rotating magnetic core with 28 skewed slots for smooth, quiet torque.',
    intuition: 'Twisting the slots by one full pitch keeps stator and rotor teeth from locking together.',
    narration:
      'Floating across a razor-thin air gap inside the stator is the laminated rotor core, carrying twenty-eight outer slots. Notice how the slots spiral slightly along the length of the cylinder—exactly one slot pitch of twist from back to front. That subtle skew prevents stator and rotor teeth from magnetically snapping into alignment, eliminating jerky cogging torque and magnetic hum.',
    keySpecLabel: 'Geometry',
    keySpecValue: '28 Slots • 44 Sheets',
    secondarySpecLabel: 'Slot Skew',
    secondarySpecValue: '12.86° (1 Slot Pitch)',
    physicsPrinciple: 'Anti-Cogging Harmonic Skew',
    assembledPos: [0, 0, 0],
    explodedPos: [0, 0, 2.75],
    cameraPos: [3.7, 1.55, 6.4],
    cameraTarget: [0, 0, 2.75],
    highlightColor: '#d4a574',
    order: 4,
    explodeRange: [0.54, 0.86],
    cutawayAffected: false,
    explodeSpin: 0.1,
    labelOffset: [0, -1.75, 0],
  },
  {
    id: 'squirrel-cage',
    code: 'SYS-05',
    subsystem: 'TORQUE GENERATION',
    name: 'Squirrel-Cage Bars & End Rings',
    material: 'Die-Cast Pure Aluminium',
    role: 'Short-circuited conductor cage where induced currents react with stator flux to create torque.',
    intuition: 'The rotor has no wires connected to it—current is induced wirelessly, just like a transformer secondary.',
    narration:
      'Here is the genius of Nikola Tesla’s induction machine: twenty-eight heavy aluminium bars permanently welded at both ends into solid short-circuit rings, forming a rugged cage. The rotor has no wires or brushes connected to it at all; current is induced wirelessly across the air gap, just like the secondary coil of a transformer. Those swirling bar currents push against the spinning stator field via the Lorentz force, turning electrical energy straight into shaft torque.',
    keySpecLabel: 'Cage',
    keySpecValue: '28 Skewed Bars + 2 Rings',
    secondarySpecLabel: 'Cooling Fins',
    secondarySpecValue: '28 Cast End-Ring Blades',
    physicsPrinciple: 'Faraday Induction + Lorentz Force',
    assembledPos: [0, 0, 0],
    explodedPos: [0, 0, 4.15],
    cameraPos: [3.7, 1.55, 7.8],
    cameraTarget: [0, 0, 4.15],
    highlightColor: '#e5be8e',
    order: 5,
    explodeRange: [0.46, 0.8],
    cutawayAffected: false,
    explodeSpin: -0.09,
    labelOffset: [0, 1.8, 0],
  },
  {
    id: 'shaft',
    code: 'SYS-06',
    subsystem: 'MECHANICAL DRIVETRAIN',
    name: 'Rotor Shaft',
    material: '42CrMo4 Alloy Steel (Ground)',
    role: 'Stepped steel axle delivering mechanical power via a DIN 6885 drive keyway.',
    intuition: 'Every kilowatt converted electromagnetically across the air gap leaves the machine through this shaft.',
    narration:
      'Turned and precision-ground from high-tensile forty-two-C-r-M-o-four alloy steel, the stepped shaft locates the rotor core, ball bearings, and rear cooling fan at exact shoulders. On the output end, a milled parallel keyway holds a hardened steel feather key so pulleys, gearboxes, and couplings lock tight with zero slip. Every watt of torque created inside the squirrel cage exits the motor right here.',
    keySpecLabel: 'Drive Key',
    keySpecValue: 'DIN 6885 Parallel Keyway',
    secondarySpecLabel: 'Retention',
    secondarySpecValue: 'Ground Journals + Circlips',
    physicsPrinciple: 'Torsional Power Transmission',
    assembledPos: [0, 0, 0.15],
    explodedPos: [0, 0, 5.45],
    cameraPos: [4.2, 1.7, 9.6],
    cameraTarget: [0, 0, 5.45],
    highlightColor: '#e2e8f0',
    order: 6,
    explodeRange: [0.38, 0.72],
    cutawayAffected: false,
    explodeSpin: 0.06,
    labelOffset: [0, -1.65, 0],
  },
  {
    id: 'front-shield',
    code: 'SYS-07',
    subsystem: 'DRIVE-END SUPPORT',
    name: 'Front End Shield + Bearing',
    material: 'Cast Iron & 52100 Bearing Steel',
    role: 'Drive-end locating bell housing and deep-groove ball bearing.',
    intuition: 'Centers the rotor to sub-millimeter precision so magnetic pull stays balanced all around.',
    narration:
      'Bolted flush to the front spigot of the frame, the drive-end shield holds the spinning rotor strictly concentric inside the stator bore. Seated inside its machined hub is a ten-ball deep-groove bearing fitted with a brass grease nipple to shoulder heavy belt and coupling loads. Even a tiny wobble here would unbalance magnetic attraction and wear the rotor against the stator.',
    keySpecLabel: 'Bearing',
    keySpecValue: 'Locating DE • 10-Ball',
    secondarySpecLabel: 'Lubrication',
    secondarySpecValue: 'Brass Grease Zerk',
    physicsPrinciple: 'Concentric Air-Gap Alignment',
    assembledPos: [0, 0, 1.48],
    explodedPos: [0, 0, 6.7],
    cameraPos: [3.8, 1.65, 10.6],
    cameraTarget: [0, 0, 6.7],
    highlightColor: '#d9ab73',
    order: 7,
    explodeRange: [0.24, 0.54],
    cutawayAffected: true,
    explodeSpin: -0.14,
    labelOffset: [0, 1.9, 0],
  },
  {
    id: 'rear-shield',
    code: 'SYS-08',
    subsystem: 'NON-DRIVE SUPPORT',
    name: 'Rear End Shield + Bearing',
    material: 'Cast Iron & 52100 Bearing Steel',
    role: 'Non-drive-end bell housing and floating bearing allowing thermal shaft expansion.',
    intuition: 'Lets the steel shaft grow microscopically as it heats up without pinching the bearings.',
    narration:
      'Closing the opposite end of the motor, the rear end shield seals out dust and moisture while cradling the shaft in a matching deep-groove bearing. Because a steel shaft grows longer as it warms under continuous industrial load, this rear bearing is engineered to float slightly in its housing. That freedom prevents crushing axial thrust while keeping both ends sealed tight.',
    keySpecLabel: 'Bearing',
    keySpecValue: 'Floating NDE • 10-Ball',
    secondarySpecLabel: 'Fastening',
    secondarySpecValue: '6-Bolt Spigot Flange',
    physicsPrinciple: 'Thermal Axial Float Allowance',
    assembledPos: [0, 0, -1.48],
    explodedPos: [0, 0, -3.55],
    cameraPos: [3.8, 1.65, 0.2],
    cameraTarget: [0, 0, -3.55],
    highlightColor: '#d9ab73',
    order: 8,
    explodeRange: [0.24, 0.54],
    cutawayAffected: true,
    explodeSpin: 0.14,
    labelOffset: [0, -1.9, 0],
  },
  {
    id: 'cooling-fan',
    code: 'SYS-09',
    subsystem: 'ACTIVE COOLING',
    name: 'Cooling Fan',
    material: 'Glass-Filled Polyamide & Steel Hub',
    role: 'Shaft-mounted radial impeller driving high-velocity cooling air across the frame.',
    intuition: 'Acts like a shaft-driven wind tunnel that cools equally well in forward or reverse rotation.',
    narration:
      'Pressed onto the rear shaft stub outside the bearing sits the nine-blade radial cooling impeller, spinning locked to rotor speed. Its curved blades draw cool room air through the rear grille and fling it outward against the inside of the shroud. Because the rotor runs almost at synchronous speed under normal loads, cooling airflow stays strong whenever torque is being delivered.',
    keySpecLabel: 'Impeller',
    keySpecValue: '9 Swept Radial Blades',
    secondarySpecLabel: 'Drive',
    secondarySpecValue: 'Shaft-Locked (Nr RPM)',
    physicsPrinciple: 'Centrifugal Forced-Air Cooling',
    assembledPos: [0, 0, -1.9],
    explodedPos: [0, 0, -4.85],
    cameraPos: [3.7, 1.55, -1.2],
    cameraTarget: [0, 0, -4.85],
    highlightColor: '#cbd5e1',
    order: 9,
    explodeRange: [0.16, 0.44],
    cutawayAffected: false,
    explodeSpin: 0.35,
    labelOffset: [0, 1.85, 0],
  },
  {
    id: 'fan-cover',
    code: 'SYS-10',
    subsystem: 'AIRFLOW SHROUD',
    name: 'Fan Cover',
    material: 'Pressed Carbon Steel (IP20)',
    role: 'Protective intake cowl that guards the impeller and directs air over the stator fins.',
    intuition: 'Redirects radial fan blast into an axial airstream hugging every cooling fin.',
    narration:
      'Wrapping over the rear end is the deep-drawn steel fan cover, secured by four bolted mounting ears. Its concentric intake grille shields operators from the spinning impeller while allowing unrestricted air entry. Once air leaves the fan tips, the curved cowl turns the flow forward so it sweeps briskly down every fin channel of the stator frame.',
    keySpecLabel: 'Grille',
    keySpecValue: '20-Spoke Guard • 28 Vents',
    secondarySpecLabel: 'Mounting',
    secondarySpecValue: '4-Bolt Flange Ears',
    physicsPrinciple: 'Axial Airflow Channeling',
    assembledPos: [0, 0, -2.25],
    explodedPos: [0, 0, -6.2],
    cameraPos: [3.8, 1.65, -2.4],
    cameraTarget: [0, 0, -6.2],
    highlightColor: '#d9ab73',
    order: 10,
    explodeRange: [0.02, 0.28],
    cutawayAffected: true,
    explodeSpin: -0.18,
    labelOffset: [0, -1.95, 0],
  },
  {
    id: 'terminal-box',
    code: 'SYS-11',
    subsystem: 'POWER INTERFACE',
    name: 'Terminal Box',
    material: 'Cast Iron, Brass Studs & Copper Links',
    role: 'Sealed top junction enclosure housing U1/V1/W1 and W2/U2/V2 mains terminals.',
    intuition: 'Moving three copper bridge links configures the same motor for Star or Delta voltage.',
    narration:
      'Mounted atop the stator pedestal, the sealed terminal box brings all six stator coil leads up to solid brass U-one, V-one, W-one and W-two, U-two, V-two studs. Placing the three copper links vertically as shown wires the motor in four-hundred-volt Delta for full power, whereas bridging the top row horizontally selects six-hundred-ninety-volt Star. It is the electrical handshake between your three-phase supply and the copper coils below.',
    keySpecLabel: 'Terminals',
    keySpecValue: 'IEC 6-Stud Matrix',
    secondarySpecLabel: 'Wiring',
    secondarySpecValue: '400V Δ / 690V Y Links',
    physicsPrinciple: 'Three-Phase Line-to-Phase Coupling',
    assembledPos: [0, 1.56, 0],
    explodedPos: [0, 2.85, -2.0],
    cameraPos: [3.4, 4.3, 1.4],
    cameraTarget: [0, 2.85, -2.0],
    highlightColor: '#e5be8e',
    order: 11,
    explodeRange: [0.0, 0.25],
    cutawayAffected: false,
    explodeSpin: 0,
    labelOffset: [0, 1.15, 0],
  },
];

export const PARTS_BY_ID = Object.fromEntries(
  MOTOR_PARTS.map((part) => [part.id, part])
) as Record<string, MotorPartData>;
