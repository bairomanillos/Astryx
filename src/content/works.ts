/* One picture or clip. Files live in public/works/. */
export type Piece = {
  /* Used in the page address: lower-case letters, digits and hyphens. */
  slug: string
  title: string
  kind: 'rendering' | 'animation'
  /* One short sentence, shown in the gallery. */
  description: string
  /* The picture, or for an animation the still shown before it plays. */
  image: string
  /* Animations only. */
  video?: string
  seconds?: number
  /* The moment, in seconds, that the still was taken from. */
  imageAt?: number
  hasSound?: boolean
  /* What it shows, for people who can't see it. */
  alt: string
  width: number
  height: number
}

/* A design with one or more pieces. Its page has one comment section. */
export type Project = {
  slug: string
  title: string
  description: string
  tools?: string[]
  /* Other people's work used in it, such as 3D models. */
  credits?: string[]
  pieces: Piece[]
}

/* The first piece of the first project leads the home page. */
export const projects: Project[] = [
  {
    slug: 'house',
    title: 'House on footings',
    description:
      'A small timber-clad house with a red roof, put together piece by piece from the footings up. The walls then turn clear to show the pipes, tanks and drains.',
    tools: ['Claude', 'BIMcraft', 'Blender'],
    pieces: [
      {
        slug: 'house-build',
        title: 'House build',
        kind: 'animation',
        description: 'From bare ground to roof, then through the walls to the plumbing.',
        image: 'works/house-build.jpg',
        video: 'works/house-build.mp4',
        seconds: 37,
        imageAt: 11,
        alt: 'Raised timber house with a red roof and a railed porch on a block of lawn',
        width: 1920,
        height: 1080,
      },
    ],
  },
  {
    slug: 'carport',
    title: 'Two-car carport canopy',
    description:
      'A folded canopy over two parking bays, with a timber-look ceiling, yellow braces and a firewall at the back. The utility and garbage rooms sit behind the cars.',
    tools: ['Claude', 'Blender'],
    pieces: [
      {
        slug: 'carport-corner',
        title: 'Carport from the corner',
        kind: 'rendering',
        description: 'The canopy folds up towards the driveway.',
        image: 'works/carport-corner.jpg',
        alt: 'Concrete carport with a folded roof sheltering a black pickup and a white off-roader',
        width: 1920,
        height: 1080,
      },
      {
        slug: 'carport-exploded',
        title: 'Carport, exploded view',
        kind: 'rendering',
        description: 'Every layer, from the flashing down to the footings.',
        image: 'works/carport-exploded.jpg',
        alt: 'Labelled exploded view: end flashing, roof, gutter, fascia boards, ceiling, framing and columns, firewall, downspouts, utility and garbage rooms',
        width: 2000,
        height: 1402,
      },
      {
        slug: 'carport-animation',
        title: 'Carport animation',
        kind: 'animation',
        description: 'A walk around the canopy before its roof blows off to show the steel.',
        image: 'works/carport-animation.jpg',
        video: 'works/carport-animation.mp4',
        seconds: 25,
        hasSound: true,
        alt: 'Steel roof framing of the carport seen from above, with roof pieces flying away',
        width: 1280,
        height: 720,
      },
      {
        slug: 'carport-front',
        title: 'Carport from the front',
        kind: 'rendering',
        description: 'Two bays, seen straight on.',
        image: 'works/carport-front.jpg',
        alt: 'Front of the carport with a black pickup and a white off-roader side by side',
        width: 1920,
        height: 1080,
      },
      {
        slug: 'carport-ceiling',
        title: 'Under the carport ceiling',
        kind: 'rendering',
        description: 'Boards and downlights over the parking bays.',
        image: 'works/carport-ceiling.jpg',
        alt: 'Low view up at the timber-look ceiling and its downlights above the two cars',
        width: 1920,
        height: 1080,
      },
    ],
  },
  {
    slug: 'court',
    title: 'Covered sports court',
    description:
      'A long gabled hall over a blue court. Open mesh sides let the air through, and a wide shutter opens the front to the street.',
    pieces: [
      {
        slug: 'court-street',
        title: 'Court from the street',
        kind: 'rendering',
        description: 'The gable and open shutter face the road.',
        image: 'works/court-street.jpg',
        alt: 'White gabled hall with dark steel columns seen across a road, palms behind',
        width: 1920,
        height: 1200,
      },
      {
        slug: 'court-front',
        title: 'Court from the front',
        kind: 'rendering',
        description: 'Straight through the entrance to the playing surface.',
        image: 'works/court-front.jpg',
        alt: 'Symmetrical front of the hall with the blue court visible through the entrance',
        width: 1920,
        height: 1200,
      },
      {
        slug: 'court-side',
        title: 'Court from the southeast',
        kind: 'rendering',
        description: 'The long side, bay after bay.',
        image: 'works/court-side.jpg',
        alt: 'Long side of the hall with repeated steel bays, lawn and palm trees',
        width: 1920,
        height: 1200,
      },
    ],
  },
]

export const pieces: Piece[] = projects.flatMap((project) => project.pieces)

export const projectOf = (piece: Piece) => projects.find((project) => project.pieces.includes(piece))!
