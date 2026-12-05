// True or False: question pool. Plain data only, loaded by index.html before the game code.
// One question per line, between the two backticks:
//   answer|category letter|statement|correction      (correction: false statements only)
// Category letters are listed in TOPICS in index.html. Don't use backticks or backslashes in a question.
const QUESTIONS = `F|A|Bats are completely blind.|Bats can see; many also use echolocation.
F|A|Spiders are insects.|Spiders are arachnids, with eight legs rather than six.
F|A|Goldfish have a memory of only three seconds.|Goldfish can remember things for months.
F|A|Camels store water in their humps.|Camel humps store fat, not water.
T|A|Male seahorses carry the young.
T|A|Starfish do not have a brain.
F|A|Hippos are closely related to horses.|Hippos' closest living relatives are whales.
F|A|Ants have lungs.|Ants have no lungs; they breathe through tiny holes and tubes.
F|A|Kangaroos can easily walk backwards.|Kangaroos can't easily walk backwards.
F|A|A shark's skeleton is made mostly of bone.|A shark's skeleton is made of cartilage.
T|A|Female mosquitoes are the ones that bite people.
T|A|Axolotls can regrow lost limbs.
T|A|Some jellyfish can glow in the dark.
F|A|Axolotls are a kind of fish.|Axolotls are amphibians, a kind of salamander.
F|A|A rhino's horn is made of ivory.|A rhino's horn is made of keratin, like hair and nails.
T|A|Some snakes lay eggs while others give birth to live young.
F|A|Turtles can leave their shells and move into new ones.|A turtle's shell is part of its skeleton, so it can't leave it.
T|A|An octopus has three hearts.
T|A|Sea otters often hold paws or wrap in kelp to avoid drifting apart.
T|A|Cows have a stomach with four compartments.
T|A|Koalas have fingerprints that look similar to human ones.
T|A|Owls cannot move their eyeballs in their sockets the way humans do.
T|A|Giraffes have the same number of neck bones as humans.
T|A|Butterflies can taste with their feet.
T|A|Frogs absorb water through their skin.
T|A|Elephants cannot jump.
T|A|Crocodiles are more closely related to birds than to lizards.
T|A|The platypus lays eggs.
T|A|Flamingos get their pink colour from their food.
F|A|Ostriches bury their heads in the sand to hide.|Ostriches don't bury their heads; they may lie flat with the head to the ground.
F|A|Chameleons can only change colour to match their background.|Chameleons also change colour to communicate and with temperature or mood.
F|A|Bulls are enraged mainly by the colour red.|Bulls react to movement; they don't see red the way we do.
F|A|The koala is a species of bear.|The koala is a marsupial, not a bear.
T|A|A hummingbird can fly backwards.
T|A|Octopuses have blue blood.
T|A|A giraffe's tongue is dark bluish or purplish.
T|A|Wombats produce cube-shaped droppings.
T|A|Honeybees communicate directions by dancing.
T|A|Crows can recognise individual human faces.
T|A|Elephants use their trunks as snorkels when swimming.
T|A|A newborn giraffe can stand within about an hour or so.
T|A|Dogs have a third eyelid.
F|A|Wombats are native to South America.|Wombats are native to Australia.
F|A|Dogs cannot see any colours at all.|Dogs see some colours, mainly blues and yellows.
T|A|Pigs have very little ability to cool themselves by sweating.
F|A|Elephants have the shortest pregnancy of any mammal.|Elephants have the longest pregnancy of any mammal, nearly two years.
T|A|Some penguins offer pebbles during courtship.
T|A|Rabbits' teeth keep growing throughout their lives.
F|A|A scorpion is a type of insect.|A scorpion is an arachnid, not an insect.
T|A|Many sharks continually replace lost teeth.
F|A|The blue whale mainly eats large fish.|The blue whale mainly eats krill, tiny shrimp-like animals.
T|A|Snakes use their tongues to help them smell.
F|A|Bats are a type of rodent.|Bats are not rodents; they form their own order of mammals.
T|A|Dolphins can sleep with one half of the brain at a time.
F|A|Penguins live only in Antarctica.|Penguins also live in places such as South Africa, South America and Australia.
T|A|An ostrich's eye is bigger than its brain.
T|A|Cats cannot taste sweetness.
T|A|Some frogs can survive being frozen in winter.
T|A|Land snails have eyes on the tips of their longer tentacles.
F|A|Earthworms have no blood.|Earthworms do have blood, and it is red.
T|A|Ants can farm aphids for their sugary honeydew.
T|A|Corals are animals.
T|A|The capybara is the largest living rodent.
F|A|Wolves in the wild fight their way to alpha status in the pack.|Wild wolf packs are usually families led by the parents.
F|A|Elephants travel to a special graveyard to die.|There is no evidence of elephant graveyards that they travel to.
F|A|Snakes unhinge their jaws to swallow large prey.|Snakes don't unhinge their jaws; stretchy ligaments let them open very wide.
F|A|Cockroaches would be unharmed by any dose of radiation.|Cockroaches tolerate more radiation than humans, but a high enough dose kills them.
F|A|Urine is a recommended treatment for jellyfish stings.|Urine is not recommended and can make a sting worse.
F|A|Humans evolved from chimpanzees.|Humans and chimpanzees share a common ancestor.
F|A|A snail can have no more than ten teeth.|Many snails have thousands of tiny teeth.
T|A|A shrimp's heart is located in its head region.
T|A|Polar bears have black skin under their fur.
T|A|Sloths can hold their breath longer than dolphins.
T|A|A tiger's skin is striped, not just its fur.
T|A|Some turtles can absorb oxygen through their rear end.
T|A|A woodpecker's long tongue wraps around the back of its skull.
T|A|Reindeer eye colour changes between summer and winter.
T|A|The mantis shrimp can strike hard enough to crack aquarium glass.
T|A|Sea cucumbers can expel some of their internal organs in defence.
F|A|A shark is more closely related to a tuna than a ray.|Sharks are more closely related to rays than to tuna.
T|A|Horses can sleep while standing up.
F|A|The echidna gives birth to live young without laying eggs.|The echidna lays eggs.
T|A|Tardigrades can survive extreme dehydration.
F|A|Narwhal tusks are horns growing from the top of the skull.|A narwhal's tusk is a long tooth.
T|A|Elephant shrews are more closely related to elephants than to true shrews.
F|A|The Komodo dragon is native to Madagascar.|The Komodo dragon is native to Indonesia.
T|A|Hyenas are more closely related to cats than to dogs.
F|A|Seahorses swim mainly by beating a large tail fin.|Seahorses swim mainly with a small, fast-beating fin on their back.
T|A|Sharks existed before trees.
T|A|Camels originally evolved in North America.
T|A|The okapi's closest living relative is the giraffe.
F|A|The red panda is a close relative of the giant panda.|The red panda belongs to its own family, separate from bears like the giant panda.
T|A|Killer whales are the largest members of the dolphin family.
T|A|Whales evolved from land-dwelling mammals.
T|A|Male platypuses have venomous spurs on their hind legs.
T|A|A cuttlefish is a mollusc, not a fish.
T|A|A jellyfish's body is about 95 percent water.
F|A|Worker honeybees are male.|Worker honeybees are female.
T|A|Male honeybees (drones) have no stinger.
T|A|The pistol shrimp snaps its claw so fast it can stun prey.
T|A|The Arctic tern makes one of the longest migrations of any animal.
T|A|The slow loris is a venomous primate.
F|A|Spiders are more closely related to insects than to scorpions.|Spiders are more closely related to scorpions than to insects.
T|A|Horseshoe crabs are more closely related to spiders than to true crabs.
T|A|The peregrine falcon is the fastest animal when diving.
T|A|Snakes cannot blink because they have no movable eyelids.
F|A|Gorillas are the closest living relatives of humans.|Chimpanzees and bonobos are our closest living relatives.
T|A|Greenland sharks can live for centuries.
F|A|The kangaroo rat is a type of kangaroo.|The kangaroo rat is a rodent, not a kangaroo.
F|A|Sloths are closely related to monkeys.|Sloths are related to anteaters and armadillos, not monkeys.
T|A|Honeybees have five eyes.
T|A|The wandering albatross has the largest wingspan of any living bird.
T|A|Hippos secrete a reddish fluid that acts as a natural sunscreen.
T|A|Piranhas are omnivores and rarely attack people.
T|A|Sharks can get cancer.
T|A|Most major staple crops, such as wheat, rice and corn, do not depend on bees for pollination.
T|A|Ticks wait on grass and brush rather than dropping from trees.
T|A|Fungi are more closely related to animals than to plants.
F|A|Dimetrodon was a dinosaur.|Dimetrodon was not a dinosaur; it was closer to the ancestors of mammals.
T|A|Birds are living theropod dinosaurs.
F|A|Coal formed mostly from dinosaur remains.|Coal formed mostly from ancient plants.
T|A|Termites are more closely related to cockroaches than to ants.
F|S|The Great Wall of China is easily visible to the naked eye from the Moon.|The Great Wall is far too narrow to see from the Moon with the naked eye.
F|S|Lightning never strikes the same place twice.|Lightning can strike the same place many times.
T|S|Water expands when it freezes.
F|S|Sound can travel through the vacuum of space.|Sound needs a material to travel through, so it can't cross a vacuum.
F|S|Air is mostly oxygen.|Air is mostly nitrogen (about 78%); oxygen is about 21%.
F|S|A magnet attracts all metals.|Magnets attract only some metals, such as iron, nickel and cobalt.
T|S|Airplane black boxes are bright orange.
F|S|The chemical symbol for gold is Gd.|The chemical symbol for gold is Au.
T|S|Sound travels faster in water than in air.
T|S|Pure water boils at a lower temperature high up in the mountains.
T|S|Diamonds and graphite are both forms of carbon.
T|S|Gallium can melt in your hand.
T|S|Lightning can turn sand into glass.
T|S|Rainbows can appear as full circles from an aeroplane.
T|S|Lithium is the lightest metal.
F|S|Dry ice is frozen water.|Dry ice is frozen carbon dioxide.
T|S|Absolute zero is about minus 273 degrees Celsius.
T|S|Light slows down when it passes into glass.
T|S|Hydrogen is the most abundant element in the universe.
T|S|Ozone is a form of oxygen.
F|S|In a vacuum, heavier objects fall faster than lighter ones.|In a vacuum, heavy and light objects fall at the same rate.
T|S|Carbon dioxide gas is denser than air.
T|S|Earth's inner core is solid.
F|S|The outer colour of a normal rainbow is violet.|The outer colour of a normal rainbow is red.
T|S|Graphite conducts electricity.
F|S|Water conducts electricity best when it is completely pure.|Pure water conducts very poorly; dissolved salts make it conduct.
F|S|An egg can only be balanced on its end on the spring equinox.|Eggs can be balanced on end on any day of the year.
F|S|Velcro was invented by NASA for the space program.|Velcro was invented by Swiss engineer George de Mestral.
F|S|Pencils contain lead.|Pencil "lead" is graphite mixed with clay.
F|S|The white clouds rising from power plant cooling towers are smoke.|Those clouds are mostly condensed water droplets.
T|S|Contrails are mainly condensed water vapor.
T|S|The speed of light is about 300,000 kilometers per second.
T|S|Some metals, such as sodium, are soft enough to cut with a knife.
T|S|Water is densest at about 4 degrees Celsius.
T|S|Helium was identified in the Sun's spectrum before it was isolated on Earth.
F|S|Mass and weight are exactly the same physical quantity.|Mass is the amount of matter; weight is the force of gravity on it.
T|S|Bismuth can form colourful, step-shaped crystals.
F|S|Lead is the densest element.|Osmium is far denser than lead.
T|S|Fluorine is the most electronegative element.
T|S|Silver is the best electrical conductor of all metals.
T|S|Tungsten has the highest melting point of all metals.
F|S|Mercury is the only element that is liquid at room temperature.|Bromine is also a liquid element at room temperature.
T|S|Helium cannot be made solid at normal pressure, even near absolute zero.
F|S|Absolute zero has been reached exactly in laboratories.|Absolute zero has been approached very closely, but never reached.
T|S|Uranium is named after the planet Uranus.
F|S|Plutonium is named after the Greek god of war.|Plutonium is named after Pluto. The war god's name went to Mars.
F|S|Carbon-14 dating is used to find the age of dinosaur fossils.|Carbon-14 only works up to about 50,000 years, far too short for dinosaurs.
F|S|Isotopes of the same element have different numbers of protons.|Isotopes have the same number of protons but different numbers of neutrons.
T|S|One kelvin is the same size as one degree Celsius.
T|S|Minus 40 is the same temperature in Celsius and Fahrenheit.
T|S|Melting ice is an endothermic process.
F|S|Catalysts are used up completely in the reactions they speed up.|Catalysts are not used up by the reactions they speed up.
F|S|A liquid with pH 3 is only twice as acidic as one with pH 6.|pH 3 is 1,000 times more acidic than pH 6.
T|S|Earth's magnetic poles have swapped places many times in the past.
T|S|Rocks near the top of Mount Everest contain fossils of sea creatures.
T|S|Pumice is a rock that can float on water.
T|S|Lightning is hotter than the surface of the Sun.
F|S|You see a rainbow while facing towards the Sun.|You see a rainbow with the Sun behind you.
T|S|In a double rainbow, the second bow has its colours in reverse order.
T|S|Microwave ovens heat food mainly by making water molecules move.
F|S|Microwave ovens make food radioactive.|Microwaved food does not become radioactive.
T|S|Aluminium is the most abundant metal in Earth's crust.
T|S|Oxygen is the most abundant element in Earth's crust by mass.
F|S|NASA spent millions developing the Fisher space pen for its astronauts.|The Fisher company developed the space pen with its own money.
T|S|Most natural diamonds formed deep in Earth's mantle, not from compressed coal.
T|S|So-called heat lightning is ordinary lightning that is too far away to hear.
T|S|Seismologists today mostly use the moment magnitude scale instead of the Richter scale.
T|S|The ozone hole and global warming are two separate environmental problems.
T|S|Bananas contain a small amount of radioactive potassium-40.
F|A|An adult human has 300 bones.|An adult human usually has 206 bones.
F|A|Humans breathe out more oxygen than they breathe in.|We breathe out less oxygen than we breathe in (about 16% vs 21%).
F|A|Humans use only ten percent of their brains.|Brain scans show that we use virtually all of our brain.
F|A|Hair and nails keep growing after death.|Hair and nails don't grow after death; the skin shrinks back.
T|A|The human nose helps shape how food tastes.
T|A|The brain itself has no pain receptors.
F|A|Antibiotics are effective against the common cold virus.|Antibiotics work against bacteria, not viruses such as the cold.
F|A|Swallowed chewing gum stays in your stomach for seven years.|Swallowed gum usually passes out of the body within days.
T|A|Fingernails grow faster than toenails.
F|A|Humans normally have 30 pairs of chromosomes.|Humans normally have 23 pairs of chromosomes.
F|A|Cracking your knuckles is proven to cause arthritis.|Knuckle cracking has not been shown to cause arthritis.
T|A|Your stomach lining regularly replaces itself.
T|A|The human eye has a blind spot.
T|A|Adults normally have twelve pairs of ribs.
F|A|The tongue has completely separate zones for each basic taste.|All areas of the tongue with taste buds can detect every basic taste.
F|A|Tooth enamel can grow back once lost.|Lost tooth enamel does not grow back.
T|A|The liver can regrow after part of it is removed.
T|A|The cornea has no blood vessels in a healthy eye.
T|A|The small intestine is longer than the large intestine.
F|A|Red blood cells make up most of the volume of blood.|Plasma makes up most of blood's volume; red cells are under half.
F|A|Urine is produced by the bladder.|Urine is produced by the kidneys; the bladder stores it.
F|A|A lack of vitamin C causes rickets.|Rickets is mainly caused by lack of vitamin D. Lack of vitamin C causes scurvy.
F|A|The iris is the black hole in the centre of the eye.|The black hole is the pupil; the iris is the coloured ring around it.
F|A|The left side of the brain mainly controls the left side of the body.|Each side of the brain mainly controls the opposite side of the body.
F|A|The "funny bone" is actually a bone.|The "funny bone" feeling comes from the ulnar nerve.
F|A|Muscles can push as well as pull.|Muscles can only pull; they work in opposing pairs.
F|A|A person exposed to the vacuum of space would explode.|A person would swell but not explode, because skin holds the body together.
F|A|Lactic acid buildup is what makes muscles sore a day or two after a hard workout.|Next-day soreness comes mainly from tiny muscle damage and inflammation.
F|A|Stretching before exercise reliably prevents next-day muscle soreness.|Stretching has not been shown to reliably prevent muscle soreness.
T|A|Cremated remains are mostly ground-up bone fragments rather than ash.
T|A|Men and women have the same number of ribs.
F|A|Most of your body heat escapes through your head.|The head loses heat roughly in line with its size, not most of it.
F|A|Waking a sleepwalker can seriously harm them.|Waking a sleepwalker may confuse them, but isn't known to cause serious harm.
F|A|A person having a seizure can swallow their own tongue.|It is physically impossible to swallow your own tongue.
F|A|Cotton swabs are a recommended way to clean your ears.|Doctors advise against putting cotton swabs into the ear canal.
T|A|You are slightly taller in the morning than in the evening.
F|A|Babies are born with fewer bones than adults.|Babies have more bones than adults; many later fuse together.
T|A|The stapes in the ear is the smallest bone in the body.
F|A|The left lung is larger than the right.|The right lung is larger; the left one makes room for the heart.
T|A|Mature human red blood cells have no nucleus.
F|A|The pancreas produces bile.|The liver produces bile; the gallbladder stores it.
T|A|The hyoid bone does not directly join any other bone.
F|A|The largest muscle in the body is the tongue.|The largest muscle is usually the gluteus maximus, in the buttock.
F|A|Rod cells are mainly responsible for colour vision.|Cone cells handle colour; rods help us see in dim light.
F|A|The pulmonary veins carry oxygen-poor blood.|The pulmonary veins carry oxygen-rich blood from the lungs to the heart.
T|A|The liver is the largest internal organ.
F|A|Insulin raises blood sugar levels.|Insulin lowers blood sugar levels.
T|A|The eye's lens projects an upside-down image onto the retina.
T|A|Identical twins have different fingerprints.
T|A|Fingerprints form before birth.
F|A|The left side of the heart pumps blood to the lungs.|The right side of the heart pumps blood to the lungs.
F|A|The heart stops beating briefly during every sneeze.|The heart does not stop when you sneeze.
F|A|Urine in a healthy bladder is sterile.|Healthy bladders usually contain small numbers of bacteria.
T|A|Sudden immersion in very cold water more often kills through cold shock than through hypothermia.
T|A|Average normal human body temperature is closer to 36.4 °C than to 37 °C.
T|A|Drowning is often quiet, without much splashing or shouting.
T|A|The human body contains a trace of gold.
T|A|AB negative is the rarest of the eight common blood types.
T|P|A day on Venus is longer than its year.
F|P|Pluto is currently classed as a major planet.|Pluto has been classed as a dwarf planet since 2006.
T|P|Saturn is not the only planet with rings.
F|P|The Moon is larger than Mercury.|Mercury is larger than the Moon.
T|P|Australia is wider than the Moon's diameter.
T|P|Saturn is less dense than water on average.
T|P|Neptune takes more than 100 Earth years to orbit the Sun.
T|P|Jupiter is more massive than all the other planets combined.
T|P|The Moon is slowly moving away from Earth.
T|P|Uranus rotates tipped on its side.
F|P|Astronauts in orbit are weightless because there is no gravity there.|There is gravity in orbit; astronauts float because they are in free fall.
F|P|The Moon's phases are mainly caused by Earth's shadow.|Phases happen because we see different amounts of the Moon's sunlit half.
T|P|Ganymede is larger than the planet Mercury.
T|P|Spacecraft have visited all eight planets of the Solar System.
F|P|Rockets need air to push against to move in space.|Rockets push their own exhaust backwards, which works in empty space.
F|P|The Sun will one day become a black hole.|The Sun is too small for that; it will end as a white dwarf.
F|P|The far side of the Moon never receives sunlight.|The far side gets sunlight too; we just never see it from Earth.
T|P|A lunar eclipse can only happen at full moon.
T|P|Neptune was found after mathematicians predicted where it should be.
T|P|The James Webb Space Telescope mainly observes infrared light.
T|P|Many meteor showers happen when Earth passes through comet debris.
T|P|The Sun contains more than 99 percent of the Solar System's mass.
F|P|Earth has seasons because its distance from the Sun changes through the year.|Seasons are caused by the tilt of Earth's axis.
F|P|Sunlight takes about eight hours to reach Earth.|Sunlight takes about 8 minutes to reach Earth.
T|P|Olympus Mons on Mars is the tallest known volcano in the solar system.
F|P|Mars has one moon.|Mars has two moons, Phobos and Deimos.
T|P|Venus spins in the opposite direction to most planets.
F|P|Mercury is the hottest planet in the Solar System.|Venus is the hottest planet, thanks to its thick atmosphere.
F|P|Polaris is the brightest star in the night sky.|Sirius is the brightest star in the night sky.
T|P|Voyager 1 has travelled into interstellar space.
T|P|Earth is the densest planet in the Solar System.
F|P|A comet's tail always trails behind it along its path.|A comet's tail points away from the Sun.
F|P|All the stars in a constellation are about the same distance from Earth.|Stars in a constellation can be at very different distances.
T|P|The Andromeda Galaxy is moving towards the Milky Way.
T|P|Io is the most volcanically active body in the Solar System.
F|P|Titan has lakes of liquid water on its surface.|Titan's lakes are liquid methane and ethane.
T|P|Enceladus sprays jets of water ice into space.
T|P|Voyager 2 is the only spacecraft to have flown past Uranus and Neptune.
T|P|Neither Mercury nor Venus has a moon.
T|P|A year on Mercury lasts about 88 Earth days.
F|P|The Sun's energy comes mainly from nuclear fission.|The Sun's energy comes from nuclear fusion.
T|P|Some neutron stars spin hundreds of times per second.
F|P|Saturn's main rings are thousands of kilometres thick.|Saturn's main rings are very thin, mostly tens of metres or less.
F|P|Earth is closest to the Sun in July.|Earth is closest to the Sun in early January.
T|P|Olympus Mons is about two and a half times taller than Mount Everest.
T|P|Gravity at the altitude of the International Space Station is about 90 percent as strong as at the surface.
T|P|Seen from space, the Sun's light is essentially white.
T|G|Iceland is larger than Lithuania.
F|G|The capital of Brazil is Rio de Janeiro.|The capital of Brazil is Brasília.
F|G|Canada's capital is Toronto.|The capital of Canada is Ottawa.
F|G|The Nile flows from north to south.|The Nile flows from south to north.
F|G|Estonia is larger than Latvia.|Latvia is larger than Estonia.
F|G|The Sahara is the largest desert of any kind on Earth.|Antarctica is the largest desert; the Sahara is the largest hot one.
T|G|Greenland is the largest island that is not a continent.
T|G|Lake Baikal is the deepest lake in the world.
T|G|The Curonian Spit is shared by Lithuania and Russia.
F|G|The capital of Turkey is Istanbul.|The capital of Turkey is Ankara.
F|G|Iceland is part of the European Union.|Iceland is not an EU member.
T|G|The Atlantic Ocean is gradually getting wider.
F|G|The Atlantic is the deepest of all the oceans.|The Pacific is the deepest ocean.
T|G|Canberra is the capital of Australia.
T|G|The Volga is the longest river in Europe.
F|G|The capital of Morocco is Casablanca.|The capital of Morocco is Rabat.
T|G|Nepal's flag is not rectangular.
F|G|Zurich is the capital of Switzerland.|Bern serves as Switzerland's capital (officially the "federal city").
F|G|The capital of Pakistan is Karachi.|The capital of Pakistan is Islamabad.
F|G|The capital of Nigeria is Lagos.|The capital of Nigeria is Abuja.
F|G|Norway and Denmark share a land border.|Norway and Denmark are separated by sea.
T|G|Kaliningrad is part of Russia.
F|G|Greenland belongs to Norway.|Greenland is a self-governing part of the Kingdom of Denmark.
T|G|Most of Iceland's electricity comes from renewable sources.
F|G|Most of the Sahara is covered in sand dunes.|Most of the Sahara is rocky or gravel ground, not sand dunes.
F|G|Monaco is the smallest independent country in the world.|Vatican City is the smallest independent country.
F|G|Canada has a shorter coastline than Russia.|Canada has the longest coastline in the world, longer than Russia's.
T|G|Africa has more countries than any other continent.
T|G|Kilimanjaro is in Tanzania.
F|G|Lake Baikal is in Mongolia.|Lake Baikal is in Russia (Siberia).
F|G|Portugal shares a land border with France.|Portugal's only land border is with Spain.
T|G|Russia spans eleven time zones.
T|G|Antarctica is considered a desert.
T|G|The Nemunas river flows into the Curonian Lagoon.
T|G|Canada has more lakes than any other country.
T|G|Lesotho is completely surrounded by South Africa.
F|G|The capital of Myanmar today is Yangon.|Myanmar's capital is Naypyidaw.
T|G|France's territories span more time zones than Russia's.
T|G|The capital of Kazakhstan is Astana.
T|G|San Marino is entirely surrounded by Italy.
F|G|The Caspian Sea is connected directly to the open ocean by a strait.|The Caspian Sea is landlocked, with no natural link to the ocean.
T|G|Switzerland and Vatican City both have square flags.
F|G|The capital of Slovakia is Ljubljana.|The capital of Slovakia is Bratislava. Ljubljana is Slovenia's.
F|G|Egypt shares a land border with Saudi Arabia.|Egypt and Saudi Arabia have no land border; the Red Sea separates them.
T|G|Mongolia is the most sparsely populated sovereign country.
F|G|Lake Superior lies entirely within Canada.|Lake Superior is shared by Canada and the United States.
T|G|Lake Superior is the largest freshwater lake by surface area.
T|G|Angel Falls in Venezuela is the world's tallest uninterrupted waterfall.
F|G|Mont Blanc is on the border of France and Spain.|Mont Blanc is in the France–Italy border area.
F|G|Denali is in Canada.|Denali is in Alaska, USA.
T|G|K2 is the second-highest mountain on Earth.
T|G|Point Nemo is the spot in the ocean farthest from any land.
T|G|Australia has more sheep than people.
T|G|Kazakhstan is the largest landlocked country.
T|G|Liechtenstein and Uzbekistan are both doubly landlocked.
T|G|Bolivia's constitutional capital is Sucre.
F|G|Bern is Switzerland's largest city.|Zurich is Switzerland's largest city.
T|G|Belgium has three official languages.
T|G|South Africa has three capital cities.
T|G|Lithuania's highest point is less than 300 metres above sea level.
F|G|Lithuania's longest river is the Neris.|Lithuania's longest river is the Nemunas.
T|G|Madagascar is the fourth-largest island in the world.
F|G|Iceland lies entirely within the Arctic Circle.|Mainland Iceland lies just south of the Arctic Circle.
T|G|Russia shares a border with North Korea.
T|G|Monaco is the most densely populated country in the world.
F|G|The Amazon rainforest produces about 20 percent of the world's oxygen.|The Amazon uses up about as much oxygen as it produces.
F|G|The Cape of Good Hope is the southernmost point of Africa.|Cape Agulhas is the southernmost point of Africa.
T|G|Monaco is smaller than New York's Central Park.
T|G|Mauna Kea is taller than Mount Everest when measured from base to peak.
T|G|Part of Egypt lies in Asia.
T|G|Alaska has more active volcanoes than Hawaii.
T|G|Iceland has far more bare land than ice cover.
T|G|The Andes are the longest mountain range on land.
T|G|Istanbul lies on two continents.
T|G|Lake Baikal holds more fresh water than any other lake.
T|G|The shore of the Dead Sea is the lowest land elevation on Earth.
T|G|Japan is made up of more than six thousand islands.
F|G|Australia has a larger population than Canada.|Canada has a larger population than Australia.
F|F|Pineapples grow on tall trees.|Pineapples grow on low plants close to the ground.
T|F|Strawberries carry their seeds on the outside.
T|F|Cranberries are often harvested by flooding the fields.
F|F|Brown eggs are always more nutritious than white eggs.|Shell colour depends on the hen's breed and doesn't set nutrition.
F|F|Parmesan is traditionally made from goat milk.|Parmesan is made from cow's milk.
T|F|Bananas are botanically berries.
T|F|Carrots were grown in purple varieties before orange ones became common.
T|F|Apples float in water.
T|F|Saffron comes from a crocus flower.
T|F|Wasabi belongs to the same plant family as mustard.
F|F|Potatoes originally come from Europe.|Potatoes originally come from the Andes in South America.
F|F|White chocolate contains cocoa solids as its main ingredient.|White chocolate has cocoa butter but no cocoa solids to speak of.
T|F|Avocados are botanically berries.
T|F|Almonds are closely related to peaches.
T|F|Figs are often pollinated by tiny wasps.
F|F|Peanuts are botanically true nuts.|Peanuts are legumes.
F|F|Mushrooms are plants that photosynthesise.|Mushrooms are fungi and don't photosynthesise.
F|F|Yeast is a type of bacterium.|Yeast is a fungus.
F|F|Couscous is a type of rice.|Couscous is made from wheat (semolina).
F|F|Green tea and black tea come from completely unrelated plants.|Green and black tea come from the same plant, Camellia sinensis.
T|F|Coffee beans are the seeds of a fruit.
F|F|Prosecco is a sparkling wine from Spain.|Prosecco is from Italy.
F|F|Kiwifruit originally comes from New Zealand.|Kiwifruit originally comes from China.
T|F|Raw olives are very bitter and are usually cured before eating.
T|F|Ginger is the underground stem of a plant.
F|F|Himalayan pink salt contains far less sodium than ordinary table salt.|Himalayan pink salt has about as much sodium as table salt.
F|F|Tomato juice removes skunk smell.|Tomato juice mostly masks the smell rather than removing it.
T|F|Potatoes contain more potassium than bananas gram for gram.
T|F|Apples and peaches belong to the same plant family as roses.
T|F|The Caesar salad was invented in Tijuana, Mexico.
F|F|Espresso has more total caffeine per cup than drip coffee.|A cup of drip coffee usually has more caffeine than a single espresso.
F|F|Cheddar cheese originated in Switzerland.|Cheddar comes from England.
T|F|Cucumbers are botanically fruits.
F|F|Tea and coffee come from the same plant.|Tea and coffee come from different plants.
F|F|Nutella was invented in France.|Nutella comes from Italy.
T|F|Cashews grow attached to a fruit called a cashew apple.
T|F|Mozzarella was traditionally made from buffalo milk.
T|F|Nutmeg and mace come from the same plant.
T|F|Rhubarb leaves are considered poisonous to eat.
F|F|Capers are the seeds of an olive tree.|Capers are the flower buds of the caper bush.
T|F|Vanilla comes from the pods of an orchid.
F|F|Tapioca is made from wheat.|Tapioca is made from cassava.
T|F|Worcestershire sauce traditionally contains anchovies.
T|F|Quinoa is not a true cereal grass.
F|F|Gelatine is usually made from seaweed.|Gelatine usually comes from animal collagen (skin and bones).
T|F|Sweet potatoes and potatoes belong to different plant families.
F|F|Feta is traditionally made mainly from cow's milk.|Feta is made mainly from sheep's milk.
T|F|Brazil nuts are botanically seeds, not true nuts.
F|F|A coconut is botanically a true nut.|A coconut is botanically a drupe, like a peach.
T|F|Strawberries are not botanically berries.
F|F|Raspberries are botanically true berries.|A raspberry is a cluster of many tiny fruits, not a true berry.
T|F|Cloves are dried flower buds.
T|F|Allspice is a single spice, not a blend.
F|F|Star anise and anise come from the same plant.|Star anise and anise come from unrelated plants.
F|F|Decaffeinated coffee contains absolutely no caffeine.|Decaf still contains a small amount of caffeine.
T|F|Robusta coffee beans usually contain more caffeine than arabica.
F|F|Darjeeling tea comes from China.|Darjeeling tea comes from India.
F|F|Port wine comes from Spain.|Port comes from Portugal.
F|F|Tequila is made from cactus.|Tequila is made from the blue agave plant, which is not a cactus.
F|F|Traditional Roman carbonara contains cream.|Roman carbonara uses egg, pecorino, guanciale and pepper, with no cream.
T|F|Tempura was influenced by Portuguese cooking.
T|F|Bagels are traditionally boiled before baking.
F|F|Searing meat seals in all its juices.|Searing adds flavour and colour but doesn't seal in juices.
T|F|Bell peppers have a Scoville rating of zero.
T|F|Cocoa beans are fermented before they are made into chocolate.
T|F|Most "wasabi" served outside Japan is mainly horseradish.
T|F|Vanilla is often called the second most expensive spice after saffron.
T|F|Ketchup was once sold as a medicine.
T|F|Most of a chili's heat is in the white pith, not the seeds.
T|T|Bluetooth is named after a historical king.
F|T|Zelda is the green-clad hero you usually control in those games.|The hero is Link; Zelda is the princess.
F|T|The first iPhone was released in 2010.|The first iPhone was released in 2007.
T|T|RAM loses its contents when the computer is powered off.
F|T|Google was founded in the 1980s.|Google was founded in 1998.
T|T|QR codes can still scan when slightly damaged.
F|T|A GPS receiver must send signals up to satellites to find its position.|A GPS receiver only listens to satellite signals.
F|T|Counter-Strike began as a mod for Doom.|Counter-Strike began as a mod for Half-Life.
T|T|The Witcher games are developed by a Polish studio.
T|T|Spotify was founded in Sweden.
F|T|A browser's incognito mode makes you invisible to websites.|Websites can still see you in incognito mode, for example by your IP address.
T|T|Rice is not an effective way to dry out a water-damaged phone.
F|T|The Apple logo was inspired by Alan Turing.|The logo's designer has said Alan Turing was not the inspiration.
F|T|Private browsing hides your activity from your internet provider.|Your internet provider can still see your connections in private browsing.
T|T|Wi-Fi is not an abbreviation for "wireless fidelity".
F|T|The QWERTY keyboard layout was designed to slow typists down.|QWERTY was arranged to suit early typewriters, not simply to slow typists.
F|T|Tetris was created by a Japanese game studio.|Tetris was created by Alexey Pajitnov in the Soviet Union.
T|T|The world's first commercial text message said "Merry Christmas".
F|T|Pac-Man was created by Nintendo.|Pac-Man was created by Namco.
F|T|The World Wide Web and the Internet are the same thing.|The Web is a service that runs on top of the Internet.
T|T|Wikipedia launched in 2001.
T|T|Bitcoin's creator is known only by the pseudonym Satoshi Nakamoto.
F|T|A byte consists of four bits.|A byte consists of eight bits.
T|T|ChatGPT was publicly released in 2022.
F|T|The original iPhone shipped with an App Store.|The App Store arrived in 2008, after the original iPhone.
T|T|TikTok is owned by the company ByteDance.
F|T|Java and JavaScript are the same language under two names.|Java and JavaScript are different languages.
T|T|League of Legends was made by Riot Games.
T|T|The first computer mouse prototype had a wooden shell.
T|T|Nintendo originally made playing cards.
T|T|Skype's original software was developed by engineers in Estonia.
T|T|The Python language is named after Monty Python.
T|T|The first version of JavaScript was written in about ten days.
T|T|Git was created by Linus Torvalds.
F|T|The World Wide Web was invented at NASA.|Tim Berners-Lee invented the Web at CERN.
T|T|A moth was once found causing a fault in the Harvard Mark II computer.
F|T|The Nintendo 64 used CDs for its games.|The Nintendo 64 used cartridges.
F|T|The Elder Scrolls V: Skyrim was made by BioWare.|Skyrim was made by Bethesda.
F|T|4K resolution is 2560 by 1440 pixels.|4K is about 3840 by 2160 pixels; 2560 by 1440 is usually called 1440p or 2K.
T|T|A 1 Gbps connection can transfer up to 125 megabytes per second.
F|T|Flash memory loses its data when the power is turned off.|Flash memory keeps its data without power.
F|T|The first iPhone had a physical keyboard.|The first iPhone had a touchscreen and no physical keyboard.
T|T|The deep web is mostly private databases and accounts, not illegal marketplaces.
F|T|Twitter's founders invented the hashtag.|Chris Messina, a Twitter user, proposed the hashtag in 2007.
F|T|The Nintendo Switch was released in 2015.|The Nintendo Switch was released in 2017.
T|T|The Game Boy was released in 1989.
F|T|Pokémon Red and Green first launched in the United States.|Pokémon Red and Green launched in Japan.
T|T|The Nintendo company was founded in the 1800s.
F|T|Linux was created by Richard Stallman.|Linux was created by Linus Torvalds.
T|T|The first Android phone went on sale in 2008.
F|T|Tesla was founded by Elon Musk.|Tesla was founded by Martin Eberhard and Marc Tarpenning; Musk joined as an investor.
T|T|QR codes were invented by a subsidiary of Toyota.
F|T|The first email was sent in the 1990s.|The first network email was sent in 1971.
T|T|WhatsApp was bought by Facebook for roughly 19 billion dollars.
F|T|Instagram was founded by Mark Zuckerberg.|Instagram was founded by Kevin Systrom and Mike Krieger.
T|T|The first YouTube video was uploaded in 2005.
F|T|Amazon began as an online electronics store.|Amazon began as an online bookshop.
T|T|The first webcam was set up to watch a coffee pot.
F|T|Facebook was launched in 2008.|Facebook was launched in 2004.
T|T|The character later known as Mario first appeared as "Jumpman".
F|T|Full HD resolution is 1920 by 1200 pixels.|Full HD is 1920 by 1080 pixels.
F|O|A soccer team has twelve players on the pitch at once.|A soccer team has eleven players on the pitch.
T|O|A basketball team has five players on the court.
F|O|The Olympic Games take place every three years.|The Olympic Games are held on a four-year cycle.
F|O|In golf, the player with the highest score wins.|In golf, the lowest score usually wins.
F|O|An American football team has ten players on the field.|An American football team has eleven players on the field.
F|O|Table tennis games are normally played to 21 points today.|Table tennis games are played to 11 points.
F|O|Lithuania's men's basketball team has won an Olympic gold medal.|Lithuania's men have won Olympic bronze, but not gold.
T|O|Brazil has won the men's FIFA World Cup five times.
T|O|The 2026 FIFA World Cup was co-hosted by the USA, Canada and Mexico.
F|O|The US Open in tennis is played on grass.|The US Open is played on hard courts.
T|O|Usain Bolt ran the 100 metres in 9.58 seconds.
F|O|In the Tour de France, the yellow jersey goes to the best climber.|The yellow jersey goes to the overall leader.
F|O|In chess, a pawn reaching the last row must become a queen.|A pawn can become a queen, rook, bishop or knight.
F|O|In chess, stalemate is a win for the player with more pieces.|Stalemate is a draw.
F|O|The Olympic gold medal is made mostly of gold.|Olympic gold medals are mostly silver, plated with gold.
T|O|A marathon is about 42.2 kilometres long.
T|O|Wimbledon is played on grass courts.
F|O|The French Open is played on grass.|The French Open is played on clay.
T|O|Argentina won the 2022 FIFA World Cup.
T|O|Michael Phelps holds the record for most Olympic gold medals.
T|O|Magnus Carlsen is from Norway.
F|O|The soccer World Cup is held every two years.|The World Cup is held every four years.
T|O|Lithuania won the EuroBasket title in 1937, 1939 and 2003.
T|O|Žalgiris Kaunas won the EuroLeague in 1999.
T|O|Roger Federer won the men's singles at Wimbledon eight times.
F|O|Rafael Nadal won the French Open five times.|Rafael Nadal won the French Open 14 times.
T|O|Michael Schumacher and Lewis Hamilton each won seven Formula One world titles.
T|O|IBM's Deep Blue beat Garry Kasparov in a match in 1997.
T|O|The Rubik's Cube was invented by a Hungarian.
F|O|The 2016 Summer Olympics were held in Tokyo.|The 2016 Summer Olympics were held in Rio de Janeiro.
T|O|The Ryder Cup is a golf competition between Europe and the United States.
T|O|In cricket, a hat-trick is three wickets in three consecutive deliveries.
T|H|The Eiffel Tower can grow slightly taller in hot weather.
F|H|The Statue of Liberty was a gift from Spain.|The Statue of Liberty was a gift from France.
F|H|Vikings are known to have worn horned helmets into battle.|There is no good evidence that Vikings wore horned helmets in battle.
T|H|The Great Pyramid was once covered in smoother white casing stones.
F|H|Napoleon was extremely short for a man of his time.|Napoleon was about average height for his time.
F|H|Julius Caesar was the first Roman emperor.|Augustus was the first Roman emperor.
T|H|Elizabeth II was Britain's longest-reigning monarch.
F|H|The Chernobyl disaster happened in Russia.|Chernobyl is in Ukraine, then part of the Soviet Union.
T|H|Cleopatra lived closer in time to the Moon landing than to the Great Pyramid's construction.
T|H|Oxford University is older than the Aztec capital Tenochtitlan.
F|H|The Hundred Years' War lasted exactly one hundred years.|The Hundred Years' War lasted about 116 years.
T|H|The Grand Duchy of Lithuania once reached the Black Sea.
F|H|Napoleon died in exile on the island of Elba.|Napoleon died in exile on Saint Helena.
T|H|Lithuania was the first Soviet republic to declare independence.
F|H|The Korean War ended with a formal peace treaty.|The Korean War stopped with an armistice in 1953, not a peace treaty.
T|H|The Mongol Empire was the largest contiguous land empire in history.
F|H|Hannibal crossed the Alps with camels.|Hannibal is known for crossing the Alps with elephants.
F|H|Ferdinand Magellan survived to complete the first voyage around the world.|Magellan was killed in the Philippines in 1521, before the voyage ended.
F|H|The Apollo 13 crew landed on the Moon.|Apollo 13 had to return without landing after an oxygen tank burst.
T|H|Apollo 17 in 1972 was the last crewed Moon landing.
F|H|Archduke Franz Ferdinand was assassinated in Vienna.|Franz Ferdinand was assassinated in Sarajevo.
T|C|The Euro symbol is based on the Greek letter epsilon.
F|C|Every year divisible by 100 is a leap year.|A century year is a leap year only if divisible by 400.
F|C|Sweden uses the euro.|Sweden uses the Swedish krona.
F|C|Fortune cookies come from traditional Chinese cuisine.|Fortune cookies are linked to Japanese baking and became popular in the US.
T|C|A googol is a 1 followed by 100 zeros.
T|C|There is no Nobel Prize in mathematics.
T|C|The saxophone is classified as a woodwind instrument.
F|C|The most landed-on square in Monopoly is Boardwalk.|Jail is the most visited square in Monopoly.
T|C|Friday the 13th happens at least once every year.
F|C|Emojis were invented in the United States.|Emojis were created in Japan.
T|C|Post-it glue came from a failed attempt to make a strong adhesive.
F|C|China uses five time zones.|China officially uses a single time zone.
F|C|Cold weather itself causes the common cold.|Colds are caused by viruses, not by cold weather itself.
T|C|UV rays reach your skin on cloudy days.
F|C|Switzerland uses the euro.|Switzerland uses the Swiss franc.
T|C|Switzerland has four national languages.
F|C|Most countries drive on the left side of the road.|Most countries drive on the right.
F|C|Sushi means "raw fish" in Japanese.|"Sushi" refers to dishes with vinegared rice; raw fish alone is sashimi.
T|C|The year 2000 was a leap year.
F|C|0.999... recurring is less than 1.|0.999... recurring is exactly equal to 1.
F|C|Hungarian is closely related to German.|Hungarian is a Uralic language, unrelated to German.
F|C|Japanese uses only one writing system.|Japanese uses hiragana, katakana and kanji.
T|C|Spanish has more native speakers than English.
T|C|The ampersand (&) comes from the Latin word "et".
F|C|The @ symbol was invented for email in the 1990s.|The @ symbol was used in commerce centuries before email.
F|A|Blood inside your veins is blue until it meets oxygen.|Blood is always red; veins only look bluish through the skin.
T|C|The Mona Lisa has no visible eyebrows.
T|C|The word "emoji" is unrelated to the English word "emotion".
T|C|India's time zone is offset from UTC by a half hour.
T|C|Bubble wrap was originally designed as wallpaper.
T|C|Pringles are made from dough rather than sliced potato.
T|C|The first product ever scanned with a barcode was a pack of chewing gum.
T|C|Most new cars sold in Norway are fully electric.`;
