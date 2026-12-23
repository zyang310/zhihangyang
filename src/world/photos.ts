import brunnbyHarbour from '../assets/media/brunnby-harbour.webp';
import brunnbyShore from '../assets/media/brunnby-shore.webp';
import copenhagenBeach from '../assets/media/copenhagen-beach.webp';
import copenhagenCityHallNight from '../assets/media/copenhagen-city-hall-night.webp';
import copenhagenCityHall from '../assets/media/copenhagen-city-hall.webp';
import copenhagenCoast from '../assets/media/copenhagen-coast.webp';
import copenhagenDrinks from '../assets/media/copenhagen-drinks.webp';
import copenhagenEveningSky from '../assets/media/copenhagen-evening-sky.webp';
import copenhagenGasStation from '../assets/media/copenhagen-gas-station.webp';
import copenhagenHarbor from '../assets/media/copenhagen-harbor.webp';
import copenhagenIvy from '../assets/media/copenhagen-ivy.webp';
import copenhagenPerspective from '../assets/media/copenhagen-perspective.webp';
import copenhagenRooftops from '../assets/media/copenhagen-rooftops.webp';
import copenhagenRosenborg from '../assets/media/copenhagen-rosenborg.webp';
import copenhagenStatue from '../assets/media/copenhagen-statue.webp';
import copenhagenSunset from '../assets/media/copenhagen-sunset.webp';
import frederiksborgChapel from '../assets/media/frederiksborg-chapel.webp';
import frederiksborgLake from '../assets/media/frederiksborg-lake.webp';
import helsingorAlley from '../assets/media/helsingor-alley.webp';
import helsingorCloister from '../assets/media/helsingor-cloister.webp';
import helsingorFlags from '../assets/media/helsingor-flags.webp';
import helsingorHamlet from '../assets/media/helsingor-hamlet.webp';
import helsingorShore from '../assets/media/helsingor-shore.webp';
import jonstorpSteps from '../assets/media/jonstorp-steps.webp';
import kamakuraCrossing from '../assets/media/kamakura-crossing.webp';
import kamakuraRiver from '../assets/media/kamakura-river.webp';
import kamakuraTorii from '../assets/media/kamakura-torii.webp';
import kullabergCove from '../assets/media/kullaberg-cove.webp';
import kullabergHills from '../assets/media/kullaberg-hills.webp';
import kullabergPyramid from '../assets/media/kullaberg-pyramid.webp';
import kyotoLane from '../assets/media/kyoto-lane.webp';
import kyotoNight from '../assets/media/kyoto-night.webp';
import kyotoShrinePhoto from '../assets/media/kyoto-shrine-photo.webp';
import kyotoTeaCaddyStreet from '../assets/media/kyoto-tea-caddy-street.webp';
import kyotoToriiGates from '../assets/media/kyoto-torii-gates.webp';
import kyotoToriiPath from '../assets/media/kyoto-torii-path.webp';
import lundCathedral from '../assets/media/lund-cathedral.webp';
import lundFika from '../assets/media/lund-fika.webp';
import lundFountain from '../assets/media/lund-fountain.webp';
import lundHorse from '../assets/media/lund-horse.webp';
import naraDeer from '../assets/media/nara-deer.webp';
import naraGreatBuddha from '../assets/media/nara-great-buddha.webp';
import naraRamen from '../assets/media/nara-ramen.webp';
import naraTodaiji from '../assets/media/nara-todaiji.webp';
import newYorkDinner from '../assets/media/new-york-dinner.webp';
import newYorkFlatiron from '../assets/media/new-york-flatiron.webp';
import newYorkIceCream from '../assets/media/new-york-ice-cream.webp';
import newYorkMirror from '../assets/media/new-york-mirror.webp';
import newYorkReflection from '../assets/media/new-york-reflection.webp';
import newYorkSculpture from '../assets/media/new-york-sculpture.webp';
import newYorkTimesSquare from '../assets/media/new-york-times-square.webp';
import newYorkTower from '../assets/media/new-york-tower.webp';
import newYorkVessel from '../assets/media/new-york-vessel.webp';
import tokyoBlossomPortrait from '../assets/media/tokyo-blossom-portrait.webp';
import tokyoBlossoms from '../assets/media/tokyo-blossoms.webp';
import tokyoMeijiForest from '../assets/media/tokyo-meiji-forest.webp';
import tokyoMeijiTorii from '../assets/media/tokyo-meiji-torii.webp';
import tokyoMeijiTree from '../assets/media/tokyo-meiji-tree.webp';
import tokyoPagoda from '../assets/media/tokyo-pagoda.webp';
import tokyoShibuyaClip from '../assets/media/tokyo-shibuya.mp4';
import tokyoShibuya from '../assets/media/tokyo-shibuya.webp';
import tokyoSkytree from '../assets/media/tokyo-skytree.webp';
import tokyoSushi from '../assets/media/tokyo-sushi.webp';

// Photos for the cities on the map, in the order they show. They go two to a row. One with a `wide`
// (its width over its height) gets a row to itself.

export interface Photo {
  src: string;
  alt: string;
  /** A few words under the photo. */
  caption?: string;
  wide?: number;
  /** A video, with the photo as its first look. */
  clip?: string;
}

export const TOKYO: Photo[] = [
  { src: tokyoShibuya, clip: tokyoShibuyaClip, alt: 'Running across the Shibuya crossing, then turning back to wave' },
  { src: tokyoPagoda, alt: 'The five-story pagoda at Senso-ji under a cloudy sky' },
  { src: tokyoSushi, alt: 'Thumbs up with a friend and the chef at a sushi counter', wide: 4 / 3 },
  { src: tokyoMeijiTorii, alt: 'The wooden torii in front of Meiji Shrine' },
  { src: tokyoMeijiTree, alt: 'Laughing in front of the great round camphor tree at Meiji Shrine' },
  { src: tokyoBlossomPortrait, alt: 'Looking up at pink blossoms' },
  { src: tokyoMeijiForest, alt: 'Walking the forest path to Meiji Shrine with headphones on' },
  { src: tokyoSkytree, alt: 'Tokyo Skytree against the clouds' },
  { src: tokyoBlossoms, alt: 'Pale blossoms against a blue sky' },
];

export const JONSTORP: Photo[] = [
  { src: jonstorpSteps, alt: 'The whole group sitting on the front steps of a brick house, making hand signs at the camera', wide: 3 / 4 },
];

export const KAMAKURA: Photo[] = [
  { src: kamakuraCrossing, alt: 'The railway crossing by the sea at Kamakura High School', wide: 3 / 4 },
  { src: kamakuraTorii, alt: 'Red torii down the main street, with the sea at the far end' },
  { src: kamakuraRiver, alt: 'Driftwood in a river under a bridge' },
];

export const KYOTO: Photo[] = [
  { src: kyotoToriiPath, alt: 'A peace sign under the orange torii at Fushimi Inari' },
  { src: kyotoToriiGates, alt: 'Among the torii further up at Fushimi Inari' },
  { src: kyotoTeaCaddyStreet, alt: 'Walking down a quiet street past a tea caddy workshop' },
  { src: kyotoLane, alt: 'A narrow lane with a pruned pine leaning over it' },
  { src: kyotoNight, alt: 'The lamplit street outside Fushimi Inari at night' },
  { src: kyotoShrinePhoto, alt: 'Taking a photo of small shrines at the edge of a bamboo grove' },
];

export const NARA: Photo[] = [
  { src: naraDeer, alt: 'A selfie with one of the Nara deer', wide: 4 / 3 },
  { src: naraTodaiji, alt: 'In front of the Great Buddha Hall at Todai-ji' },
  { src: naraGreatBuddha, alt: 'The Great Buddha inside Todai-ji' },
  { src: naraRamen, alt: 'Ramen in a creamy broth, topped with fried burdock, with roast beef on the side', wide: 4 / 3 },
];

export const BRUNNBY: Photo[] = [
  { src: brunnbyHarbour, alt: 'White houses with red and green roofs climbing a wooded hill above a small harbor' },
  { src: brunnbyShore, alt: 'Rocks scattered across still, shallow water under dark clouds, a sailboat far off' },
];

export const COPENHAGEN: Photo[] = [
  { src: copenhagenRooftops, alt: 'A thumbs-up selfie high above the red roofs and canals of Christianshavn', wide: 4 / 3 },
  { src: copenhagenHarbor, alt: 'An old brick warehouse with a red tile roof on the harbor, bicycles in the foreground' },
  { src: copenhagenRosenborg, alt: "Rosenborg Castle framed by linden leaves in the King's Garden" },
  { src: copenhagenCityHall, alt: 'City Hall and its clock tower under an overcast evening sky' },
  { src: copenhagenCityHallNight, alt: 'City Hall lit up at night' },
  { src: copenhagenBeach, alt: 'Six of us sitting on the beach in the evening sun', wide: 4 / 3 },
  { src: copenhagenGasStation, alt: 'Three of us posing back to back at a gas station at night' },
  { src: copenhagenPerspective, alt: 'A trick of perspective: a tall chimney held between two fingers, with a cloud for its smoke' },
  { src: copenhagenDrinks, alt: 'Raising our glasses in a bar, thumbs up', caption: 'Drinks with my TA, Lauren!', wide: 1 },
  { src: copenhagenEveningSky, alt: 'Watching an orange sunset by the elevated metro line' },
  { src: copenhagenSunset, alt: 'Sunset down a tree-lined street, bicycles parked along the sidewalk' },
  { src: copenhagenCoast, alt: 'A path along the sea under a wide blue sky', wide: 4 / 3 },
  { src: copenhagenIvy, alt: 'Ivy turning red on an old brick building in low sun' },
  { src: copenhagenStatue, alt: 'A stone statue wearing a bike helmet, with a bottle in its mouth' },
];

export const HELSINGOR: Photo[] = [
  { src: helsingorShore, alt: 'Arms wide on the boulders by the water, with Sweden on the other side' },
  { src: helsingorAlley, alt: 'A cobbled alley between orange half-timbered houses' },
  { src: helsingorFlags, alt: 'A long row of flags blowing in the wind on the pier, under big clouds', wide: 4 / 3 },
  { src: helsingorHamlet, alt: 'An actor playing Hamlet at Kronborg Castle, lying on the floor and holding up a skull' },
  { src: helsingorCloister, alt: 'A great tree on the lawn of an old brick cloister' },
];

export const FREDERIKSBORG: Photo[] = [
  { src: frederiksborgLake, alt: 'Frederiksborg Castle across its lake, with one of the towers wrapped in scaffolding' },
  { src: frederiksborgChapel, alt: 'The gilded chapel from the gallery, looking down the rows of chairs to the organ' },
];

export const LUND: Photo[] = [
  { src: lundFountain, alt: 'Standing in front of the fountain on the university square, flowers all around it' },
  { src: lundCathedral, alt: 'The two stone towers of Lund Cathedral' },
  { src: lundFika, alt: 'A café table full of sugared buns and coffee' },
  { src: lundHorse, alt: "A horse's head up close, staring straight into the camera" },
];

export const KULLABERG: Photo[] = [
  { src: kullabergPyramid, alt: 'Five of us stacked in a pyramid on a cliff above the sea', caption: 'Five-man pyramid with my classmates', wide: 3 / 4 },
  { src: kullabergCove, alt: 'A stony path leading down to the sea between two rocky hills, under heavy clouds' },
  { src: kullabergHills, alt: 'Green fields sloping down to the trees and red roofs, with the sea behind them' },
];

export const NEW_YORK: Photo[] = [
  { src: newYorkTimesSquare, alt: 'Billboards around Times Square at sunset' },
  { src: newYorkFlatiron, alt: 'The top of the Flatiron Building lit gold at night' },
  { src: newYorkDinner, alt: 'Four of us around a table at a restaurant with brick walls', caption: 'Dinner with my sister and cousins', wide: 4 / 3 },
  { src: newYorkVessel, alt: 'Thumbs up in front of the copper honeycomb of the Vessel', caption: 'With my sister at the Vessel' },
  { src: newYorkMirror, alt: 'The two of us in a clothing store mirror', caption: 'Mirror selfie with my sister' },
  { src: newYorkReflection, alt: 'Taking a photo of my own reflection, upside down in copper panels' },
  { src: newYorkTower, alt: 'A glass tower against a deep blue sky' },
  { src: newYorkIceCream, alt: 'A tall Mixue soft serve cone on a street corner at night' },
  { src: newYorkSculpture, alt: 'A big orange cartoon figure peeking over a wall' },
];
