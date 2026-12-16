// Generated from emojibase-data 18 (MIT, https://emojibase.dev): every emoji up to Unicode Emoji 14.0 (2021), so it
// shows on Windows 10/11, macOS, iOS, Android and Linux from that year on, in the CLDR order, without the component
// characters. Names and keywords are the Unicode CLDR English annotations (Unicode, Inc., Unicode License v3).
// One emoji per line: "emoji[~]<TAB>name<TAB>keywords"; "~" marks emoji that take a skin tone.

export type EmojiGroupId = 'smileys' | 'people' | 'nature' | 'food' | 'travel' | 'activities' | 'objects' | 'symbols' | 'flags'

export interface EmojiItem {
  emoji: string
  /** English name, e.g. "grinning face". */
  name: string
  keywords: string[]
  /** Takes a skin tone modifier (👋 → 👋🏽). */
  tones?: boolean
}

export interface EmojiGroup {
  id: EmojiGroupId
  emojis: EmojiItem[]
}

const RAW: Record<EmojiGroupId, string> = {
  smileys: `
😀	grinning face	cheerful cheery grin
😃	grinning face with big eyes	awesome grin happy
😄	grinning face with smiling eyes	eye grin happy
😁	beaming face with smiling eyes	eye grin grinning
😆	grinning squinting face	closed eyes haha
😅	grinning face with sweat	cold dejected excited
🤣	rolling on the floor laughing	crying face funny
😂	face with tears of joy	crying feels funny
🙂	slightly smiling face	happy smile
🙃	upside-down face	hehe smile
🫠	melting face	disappear dissolve embarrassed
😉	winking face	flirt heartbreaker sexy
😊	smiling face with smiling eyes	blush eye glad
😇	smiling face with halo	angel angelic angels
🥰	smiling face with hearts	3 adore crush
😍	smiling face with heart-eyes	143 bae eye
🤩	star-struck	excited eyes face
😘	face blowing a kiss	adorbs bae flirt
😗	kissing face	143 date dating
☺️	smiling face	happy outlined relaxed
😚	kissing face with closed eyes	143 bae blush
😙	kissing face with smiling eyes	143 closed date
🥲	smiling face with tear	glad grateful happy
😋	face savoring food	delicious eat full
😛	face with tongue	awesome cool nice
😜	winking face with tongue	crazy epic eye
🤪	zany face	crazy eye eyes
😝	squinting face with tongue	closed eye eyes
🤑	money-mouth face	money mouth paid
🤗	smiling face with open hands	hug hugging
🤭	face with hand over mouth	giggle giggling oops
🫢	face with open eyes and hand over mouth	amazement awe disbelief
🫣	face with peeking eye	captivated embarrass hide
🤫	shushing face	quiet shh shush
🤔	thinking face	chin consider hmm
🫡	saluting face	OK good luck
🤐	zipper-mouth face	keep mouth quiet
🤨	face with raised eyebrow	disapproval disbelief distrust
😐	neutral face	awkward blank deadpan
😑	expressionless face	awkward dead fine
😶	face without mouth	awkward blank expressionless
🫥	dotted line face	depressed disappear hidden
😶‍🌫️	face in clouds	absentminded fog head
😏	smirking face	boss dapper flirt
😒	unamused face	... bored fine
🙄	face with rolling eyes	eyeroll shade ugh
😬	grimacing face	awk awkward dentist
😮‍💨	face exhaling	blow blowing exhale
🤥	lying face	liar lie pinocchio
😌	relieved face	calm peace relief
😔	pensive face	awful bored dejected
😪	sleepy face	crying good night
🤤	drooling face
😴	sleeping face	bed bedtime good
😷	face with medical mask	cold dentist dermatologist
🤒	face with thermometer	ill sick
🤕	face with head-bandage	bandage hurt injury
🤢	nauseated face	gross nasty sick
🤮	face vomiting	barf ew gross
🤧	sneezing face	fever flu gesundheit
🥵	hot face	dying feverish heat
🥶	cold face	blue blue-faced freezing
🥴	woozy face	dizzy drunk eyes
😵	face with crossed-out eyes	dead dizzy feels
😵‍💫	face with spiral eyes	confused dizzy hypnotized
🤯	exploding head	blown explode mind
🤠	cowboy hat face	cowgirl
🥳	partying face	bday birthday celebrate
🥸	disguised face	disguise eyebrow glasses
😎	smiling face with sunglasses	awesome beach bright
🤓	nerd face	brainy clever expert
🧐	face with monocle	classy fancy rich
😕	confused face	befuddled confusing dunno
🫤	face with diagonal mouth	confused confusion disappointed
😟	worried face	anxious butterflies nerves
🙁	slightly frowning face	frown sad
☹️	frowning face	frown sad
😮	face with open mouth	believe forgot omg
😯	hushed face	epic omg stunned
😲	astonished face	cost no omg
😳	flushed face	amazed awkward crazy
🥺	pleading face	begging big eyes
🥹	face holding back tears	admiration aww cry
😦	frowning face with open mouth	caught frown guard
😧	anguished face	forgot scared scary
😨	fearful face	afraid anxious blame
😰	anxious face with sweat	blue cold eek
😥	sad but relieved face	anxious call close
😢	crying face	awful cry feels
😭	loudly crying face	bawling cry sad
😱	face screaming in fear	epic fearful munch
😖	confounded face	annoyed confused cringe
😣	persevering face	concentrate concentration focus
😞	disappointed face	awful blame dejected
😓	downcast face with sweat	close cold feels
😩	weary face	crying fail feels
😫	tired face	cost feels nap
🥱	yawning face	bedtime bored goodnight
😤	face with steam from nose	anger angry feels
😡	enraged face	anger angry feels
😠	angry face	anger blame feels
🤬	face with symbols on mouth	censor cursing cussing
😈	smiling face with horns	demon devil evil
👿	angry face with horns	demon devil evil
💀	skull	body dead death
☠️	skull and crossbones	bone dead death
💩	pile of poo	bs comic doo
🤡	clown face
👹	ogre	creature devil face
👺	goblin	angry creature face
👻	ghost	boo creature excited
👽	alien	creature extraterrestrial face
👾	alien monster	creature extraterrestrial face
🤖	robot	face monster
😺	grinning cat	animal face mouth
😸	grinning cat with smiling eyes	animal eye face
😹	cat with tears of joy	animal face laugh
😻	smiling cat with heart-eyes	animal eye face
😼	cat with wry smile	animal face ironic
😽	kissing cat	animal closed eye
🙀	weary cat	animal face oh
😿	crying cat	animal cry face
😾	pouting cat	animal face
🙈	see-no-evil monkey	embarrassed evil face
🙉	hear-no-evil monkey	animal ears evil
🙊	speak-no-evil monkey	animal evil face
💌	love letter	heart mail romance
💘	heart with arrow	143 adorbs cupid
💝	heart with ribbon	143 anniversary emotion
💖	sparkling heart	143 emotion excited
💗	growing heart	143 emotion excited
💓	beating heart	143 cardio emotion
💞	revolving hearts	143 adorbs anniversary
💕	two hearts	143 anniversary date
💟	heart decoration	143 emotion hearth
❣️	heart exclamation	bang heavy mark
💔	broken heart	break crushed emotion
❤️‍🔥	heart on fire	burn love lust
❤️‍🩹	mending heart	healthier improving recovering
❤️	red heart	emotion love
🧡	orange heart	143
💛	yellow heart	143 cardiac emotion
💚	green heart	143 emotion ily
💙	blue heart	143 emotion ily
💜	purple heart	143 bestest emotion
🤎	brown heart	143
🖤	black heart	evil wicked
🤍	white heart	143
💋	kiss mark	dating emotion heart
💯	hundred points	100 TRUE a+
💢	anger symbol	angry comic mad
💥	collision	bomb boom collide
💫	dizzy	comic shining shooting
💦	sweat droplets	comic drip droplet
💨	dashing away	cloud comic dash
🕳️	hole
💬	speech balloon	bubble comic dialog
👁️‍🗨️	eye in speech bubble	balloon witness
🗨️	left speech bubble	balloon dialog
🗯️	right anger bubble	angry balloon mad
💭	thought balloon	bubble cartoon cloud
💤	ZZZ	comic good goodnight`,
  people: `
👋~	waving hand	bye cya g2g
🤚~	raised back of hand	backhand
🖐️~	hand with fingers splayed	finger raised stop
✋~	raised hand	5 five high
🖖~	vulcan salute	Vulcan finger hand
🫱~	rightwards hand	handshake hold reach
🫲~	leftwards hand	handshake hold left
🫳~	palm down hand	dismiss drop dropped
🫴~	palm up hand	beckon catch come
👌~	OK hand	awesome bet dope
🤌~	pinched fingers	gesture hand hold
🤏~	pinching hand	amount bit fingers
✌️~	victory hand	peace v
🤞~	crossed fingers	cross finger hand
🫰~	hand with index finger and thumb crossed	<3 expensive heart
🤟~	love-you gesture	ILY fingers hand
🤘~	sign of the horns	finger hand rock-on
🤙~	call me hand	Shaka hang loose
👈~	backhand index pointing left	finger hand point
👉~	backhand index pointing right	finger hand point
👆~	backhand index pointing up	finger hand point
🖕~	middle finger	hand
👇~	backhand index pointing down	finger hand point
☝️~	index pointing up	finger hand point
🫵~	index pointing at the viewer	finger hand poke
👍~	thumbs up	+1 good hand
👎~	thumbs down	-1 bad dislike
✊~	raised fist	clenched hand punch
👊~	oncoming fist	absolutely agree boom
🤛~	left-facing fist	leftwards
🤜~	right-facing fist	rightwards
👏~	clapping hands	applause approval awesome
🙌~	raising hands	celebration gesture hand
🫶~	heart hands	<3 love you
👐~	open hands	hand hug jazz
🤲~	palms up together	cupped dua hands
🤝~	handshake	agreement deal hand
🙏~	folded hands	appreciate ask beg
✍️~	writing hand	write
💅~	nail polish	bored care cosmetics
🤳~	selfie	camera phone
💪~	flexed biceps	arm beast bench
🦾	mechanical arm	accessibility prosthetic
🦿	mechanical leg	accessibility prosthetic
🦵~	leg	bent foot kick
🦶~	foot	ankle feet kick
👂~	ear	body ears hear
🦻~	ear with hearing aid	accessibility hard
👃~	nose	body noses nosey
🧠	brain	intelligent smart
🫀	anatomical heart	beat cardiology heartbeat
🫁	lungs	breath breathe exhalation
🦷	tooth	dentist pearly teeth
🦴	bone	bones dog skeleton
👀	eyes	body eye face
👁️	eye	1 body one
👅	tongue	body lick slurp
👄	mouth	beauty body kiss
🫦	biting lip	anxious bite fear
👶~	baby	babies children goo
🧒~	child	bright-eyed grandchild kid
👦~	boy	bright-eyed child grandson
👧~	girl	Virgo bright-eyed child
🧑~	person	adult
👱~	person: blond hair	blond-haired human person
👨~	man	adult bro
🧔~	person: beard	bearded person whiskers
🧔‍♂️~	man: beard	bearded man whiskers
🧔‍♀️~	woman: beard	bearded whiskers woman
👨‍🦰~	man: red hair	adult bro man
👨‍🦱~	man: curly hair	adult bro curly hair
👨‍🦳~	man: white hair	adult bro man
👨‍🦲~	man: bald	adult bro man
👩~	woman	adult lady
👩‍🦰~	woman: red hair	adult lady red hair
🧑‍🦰~	person: red hair	adult person red hair
👩‍🦱~	woman: curly hair	adult curly hair lady
🧑‍🦱~	person: curly hair	adult curly hair person
👩‍🦳~	woman: white hair	adult lady white hair
🧑‍🦳~	person: white hair	adult person white hair
👩‍🦲~	woman: bald	adult lady woman
🧑‍🦲~	person: bald	adult person
👱‍♀️~	woman: blond hair	blond-haired blonde woman
👱‍♂️~	man: blond hair	blond-haired man
🧓~	older person	adult elderly grandparent
👴~	old man	adult bald elderly
👵~	old woman	adult elderly grandma
🙍~	person frowning	annoyed disappointed disgruntled
🙍‍♂️~	man frowning	annoyed disappointed disgruntled
🙍‍♀️~	woman frowning	annoyed disappointed disgruntled
🙎~	person pouting	disappointed downtrodden frown
🙎‍♂️~	man pouting	disappointed downtrodden frown
🙎‍♀️~	woman pouting	disappointed downtrodden frown
🙅~	person gesturing NO	forbidden gesture hand
🙅‍♂️~	man gesturing NO	forbidden gesture hand
🙅‍♀️~	woman gesturing NO	forbidden gesture hand
🙆~	person gesturing OK	exercise gesture hand
🙆‍♂️~	man gesturing OK	exercise gesture hand
🙆‍♀️~	woman gesturing OK	exercise gesture hand
💁~	person tipping hand	fetch flick flip
💁‍♂️~	man tipping hand	fetch flick flip
💁‍♀️~	woman tipping hand	fetch flick flip
🙋~	person raising hand	gesture here know
🙋‍♂️~	man raising hand	gesture here know
🙋‍♀️~	woman raising hand	gesture here know
🧏~	deaf person	accessibility ear gesture
🧏‍♂️~	deaf man	accessibility ear gesture
🧏‍♀️~	deaf woman	accessibility ear gesture
🙇~	person bowing	apology ask beg
🙇‍♂️~	man bowing	apology ask beg
🙇‍♀️~	woman bowing	apology ask beg
🤦~	person facepalming	again bewilder disbelief
🤦‍♂️~	man facepalming	again bewilder disbelief
🤦‍♀️~	woman facepalming	again bewilder disbelief
🤷~	person shrugging	doubt dunno guess
🤷‍♂️~	man shrugging	doubt dunno guess
🤷‍♀️~	woman shrugging	doubt dunno guess
🧑‍⚕️~	health worker	doctor healthcare nurse
👨‍⚕️~	man health worker	doctor healthcare nurse
👩‍⚕️~	woman health worker	doctor healthcare nurse
🧑‍🎓~	student	graduate
👨‍🎓~	man student	graduate
👩‍🎓~	woman student	graduate
🧑‍🏫~	teacher	instructor lecturer professor
👨‍🏫~	man teacher	instructor lecturer professor
👩‍🏫~	woman teacher	instructor lecturer professor
🧑‍⚖️~	judge	justice law scales
👨‍⚖️~	man judge	justice law scales
👩‍⚖️~	woman judge	justice law scales
🧑‍🌾~	farmer	gardener rancher
👨‍🌾~	man farmer	gardener rancher
👩‍🌾~	woman farmer	gardener rancher
🧑‍🍳~	cook	chef
👨‍🍳~	man cook	chef
👩‍🍳~	woman cook	chef
🧑‍🔧~	mechanic	electrician plumber tradesperson
👨‍🔧~	man mechanic	electrician plumber tradesperson
👩‍🔧~	woman mechanic	electrician plumber tradesperson
🧑‍🏭~	factory worker	assembly industrial
👨‍🏭~	man factory worker	assembly industrial
👩‍🏭~	woman factory worker	assembly industrial
🧑‍💼~	office worker	architect business manager
👨‍💼~	man office worker	architect business manager
👩‍💼~	woman office worker	architect business manager
🧑‍🔬~	scientist	biologist chemist engineer
👨‍🔬~	man scientist	biologist chemist engineer
👩‍🔬~	woman scientist	biologist chemist engineer
🧑‍💻~	technologist	coder computer developer
👨‍💻~	man technologist	coder computer developer
👩‍💻~	woman technologist	coder computer developer
🧑‍🎤~	singer	actor entertainer rock
👨‍🎤~	man singer	actor entertainer rock
👩‍🎤~	woman singer	actor entertainer rock
🧑‍🎨~	artist	palette
👨‍🎨~	man artist	palette
👩‍🎨~	woman artist	palette
🧑‍✈️~	pilot	plane
👨‍✈️~	man pilot	plane
👩‍✈️~	woman pilot	plane
🧑‍🚀~	astronaut	rocket space
👨‍🚀~	man astronaut	rocket space
👩‍🚀~	woman astronaut	rocket space
🧑‍🚒~	firefighter	fire firetruck
👨‍🚒~	man firefighter	fire firetruck
👩‍🚒~	woman firefighter	fire firetruck
👮~	police officer	apprehend arrest citation
👮‍♂️~	man police officer	apprehend arrest citation
👮‍♀️~	woman police officer	apprehend arrest citation
🕵️~	detective	sleuth spy
🕵️‍♂️~	man detective	sleuth spy
🕵️‍♀️~	woman detective	sleuth spy
💂~	guard	buckingham helmet london
💂‍♂️~	man guard	buckingham helmet london
💂‍♀️~	woman guard	buckingham helmet london
🥷~	ninja	assassin fight fighter
👷~	construction worker	build fix hardhat
👷‍♂️~	man construction worker	build fix hardhat
👷‍♀️~	woman construction worker	build fix hardhat
🫅~	person with crown	monarch noble regal
🤴~	prince	crown fairy fairytale
👸~	princess	crown fairy fairytale
👳~	person wearing turban
👳‍♂️~	man wearing turban
👳‍♀️~	woman wearing turban
👲~	person with skullcap	Chinese cap gua
🧕~	woman with headscarf	bandana head hijab
🤵~	person in tuxedo	formal wedding
🤵‍♂️~	man in tuxedo	formal groom wedding
🤵‍♀️~	woman in tuxedo	formal wedding
👰~	person with veil	wedding
👰‍♂️~	man with veil	wedding
👰‍♀️~	woman with veil	bride wedding
🤰~	pregnant woman
🫃~	pregnant man	belly bloated full
🫄~	pregnant person	belly bloated full
🤱~	breast-feeding	baby breast feeding
👩‍🍼~	woman feeding baby	feed mom mother
👨‍🍼~	man feeding baby	dad father feed
🧑‍🍼~	person feeding baby	feed nanny newborn
👼~	baby angel	church face fairy
🎅~	Santa Claus	Christmas celebration claus
🤶~	Mrs. Claus	Christmas Mrs celebration
🧑‍🎄~	Mx Claus	Christmas celebration claus
🦸~	superhero	good hero superpower
🦸‍♂️~	man superhero	good hero superpower
🦸‍♀️~	woman superhero	good hero heroine
🦹~	supervillain	bad criminal evil
🦹‍♂️~	man supervillain	bad criminal evil
🦹‍♀️~	woman supervillain	bad criminal evil
🧙~	mage	fantasy magic play
🧙‍♂️~	man mage	fantasy magic play
🧙‍♀️~	woman mage	fantasy magic play
🧚~	fairy	fairytale fantasy myth
🧚‍♂️~	man fairy	Oberon Puck fairytale
🧚‍♀️~	woman fairy	Titania fairytale fantasy
🧛~	vampire	Dracula blood fangs
🧛‍♂️~	man vampire	blood fangs halloween
🧛‍♀️~	woman vampire	blood fangs halloween
🧜~	merperson	creature fairytale folklore
🧜‍♂️~	merman	Neptune Poseidon Triton
🧜‍♀️~	mermaid	creature fairytale folklore
🧝~	elf	elves enchantment fantasy
🧝‍♂️~	man elf	elves enchantment fantasy
🧝‍♀️~	woman elf	elves enchantment fantasy
🧞	genie	djinn fantasy jinn
🧞‍♂️	man genie	djinn fantasy jinn
🧞‍♀️	woman genie	djinn fantasy jinn
🧟	zombie	apocalypse dead halloween
🧟‍♂️	man zombie	apocalypse dead halloween
🧟‍♀️	woman zombie	apocalypse dead halloween
🧌	troll	fairy fantasy monster
💆~	person getting massage	face headache relax
💆‍♂️~	man getting massage	face headache relax
💆‍♀️~	woman getting massage	face headache relax
💇~	person getting haircut	barber beauty chop
💇‍♂️~	man getting haircut	barber beauty chop
💇‍♀️~	woman getting haircut	barber beauty chop
🚶~	person walking	amble gait hike
🚶‍♂️~	man walking	amble gait hike
🚶‍♀️~	woman walking	amble gait hike
🧍~	person standing	stand
🧍‍♂️~	man standing	stand
🧍‍♀️~	woman standing	stand
🧎~	person kneeling	kneel knees
🧎‍♂️~	man kneeling	kneel knees
🧎‍♀️~	woman kneeling	kneel knees
🧑‍🦯~	person with white cane	accessibility blind probing
👨‍🦯~	man with white cane	accessibility blind probing
👩‍🦯~	woman with white cane	accessibility blind probing
🧑‍🦼~	person in motorized wheelchair	accessibility
👨‍🦼~	man in motorized wheelchair	accessibility
👩‍🦼~	woman in motorized wheelchair	accessibility
🧑‍🦽~	person in manual wheelchair	accessibility
👨‍🦽~	man in manual wheelchair	accessibility
👩‍🦽~	woman in manual wheelchair	accessibility
🏃~	person running	fast hurry marathon
🏃‍♂️~	man running	fast hurry marathon
🏃‍♀️~	woman running	fast hurry marathon
💃~	woman dancing	dance dancer elegant
🕺~	man dancing	dance dancer elegant
🕴️~	person in suit levitating	business
👯~	people with bunny ears	bestie bff counterpart
👯‍♂️~	men with bunny ears	bestie bff counterpart
👯‍♀️~	women with bunny ears	bestie bff counterpart
🧖~	person in steamy room	day luxurious pamper
🧖‍♂️~	man in steamy room	day luxurious pamper
🧖‍♀️~	woman in steamy room	day luxurious pamper
🧗~	person climbing	climb climber mountain
🧗‍♂️~	man climbing	climb climber mountain
🧗‍♀️~	woman climbing	climb climber mountain
🤺	person fencing	fencer sword
🏇~	horse racing	jockey racehorse riding
⛷️	skier	ski snow
🏂~	snowboarder	ski snow snowboard
🏌️~	person golfing	ball birdie caddy
🏌️‍♂️~	man golfing	ball birdie caddy
🏌️‍♀️~	woman golfing	ball birdie caddy
🏄~	person surfing	beach ocean sport
🏄‍♂️~	man surfing	beach ocean sport
🏄‍♀️~	woman surfing	beach ocean person
🚣~	person rowing boat	canoe cruise fishing
🚣‍♂️~	man rowing boat	canoe cruise fishing
🚣‍♀️~	woman rowing boat	canoe cruise fishing
🏊~	person swimming	freestyle sport swim
🏊‍♂️~	man swimming	freestyle sport swim
🏊‍♀️~	woman swimming	freestyle man sport
⛹️~	person bouncing ball	athletic basketball championship
⛹️‍♂️~	man bouncing ball	athletic basketball championship
⛹️‍♀️~	woman bouncing ball	athletic basketball championship
🏋️~	person lifting weights	barbell bodybuilder deadlift
🏋️‍♂️~	man lifting weights	barbell bodybuilder deadlift
🏋️‍♀️~	woman lifting weights	barbell bodybuilder deadlift
🚴~	person biking	bicycle bicyclist bike
🚴‍♂️~	man biking	bicycle bicyclist bike
🚴‍♀️~	woman biking	bicycle bicyclist bike
🚵~	person mountain biking	bicycle bicyclist bike
🚵‍♂️~	man mountain biking	bicycle bicyclist bike
🚵‍♀️~	woman mountain biking	bicycle bicyclist bike
🤸~	person cartwheeling	active cartwheel excited
🤸‍♂️~	man cartwheeling	active cartwheel excited
🤸‍♀️~	woman cartwheeling	active cartwheel excited
🤼~	people wrestling	combat duel grapple
🤼‍♂️~	men wrestling	combat duel grapple
🤼‍♀️~	women wrestling	combat duel grapple
🤽~	person playing water polo	sport swimming waterpolo
🤽‍♂️~	man playing water polo	sport swimming waterpolo
🤽‍♀️~	woman playing water polo	sport swimming waterpolo
🤾~	person playing handball	athletics ball catch
🤾‍♂️~	man playing handball	athletics ball catch
🤾‍♀️~	woman playing handball	athletics ball catch
🤹~	person juggling	act balance balancing
🤹‍♂️~	man juggling	act balance balancing
🤹‍♀️~	woman juggling	act balance balancing
🧘~	person in lotus position	cross legged legs
🧘‍♂️~	man in lotus position	cross legged legs
🧘‍♀️~	woman in lotus position	cross legged legs
🛀~	person taking bath	bathtub tub
🛌~	person in bed	bedtime good goodnight
🧑‍🤝‍🧑	people holding hands	bae bestie bff
👭~	women holding hands	bae bestie bff
👫~	woman and man holding hands	bae bestie bff
👬~	men holding hands	bae bestie bff
💏~	kiss	anniversary babe bae
👩‍❤️‍💋‍👨	kiss: woman, man	anniversary babe bae
👨‍❤️‍💋‍👨	kiss: man, man	anniversary babe bae
👩‍❤️‍💋‍👩	kiss: woman, woman	anniversary babe bae
💑~	couple with heart	anniversary babe bae
👩‍❤️‍👨	couple with heart: woman, man	anniversary babe bae
👨‍❤️‍👨	couple with heart: man, man	anniversary babe bae
👩‍❤️‍👩	couple with heart: woman, woman	anniversary babe bae
👨‍👩‍👦	family: man, woman, boy	child family man
👨‍👩‍👧	family: man, woman, girl	child family man
👨‍👩‍👧‍👦	family: man, woman, girl, boy	child family girl
👨‍👩‍👦‍👦	family: man, woman, boy, boy	child family man
👨‍👩‍👧‍👧	family: man, woman, girl, girl	child family man
👨‍👨‍👦	family: man, man, boy	child family man
👨‍👨‍👧	family: man, man, girl	child family man
👨‍👨‍👧‍👦	family: man, man, girl, boy	child family girl
👨‍👨‍👦‍👦	family: man, man, boy, boy	child family man
👨‍👨‍👧‍👧	family: man, man, girl, girl	child family man
👩‍👩‍👦	family: woman, woman, boy	child family woman
👩‍👩‍👧	family: woman, woman, girl	child family woman
👩‍👩‍👧‍👦	family: woman, woman, girl, boy	child family girl
👩‍👩‍👦‍👦	family: woman, woman, boy, boy	child family woman
👩‍👩‍👧‍👧	family: woman, woman, girl, girl	child family woman
👨‍👦	family: man, boy	child family man
👨‍👦‍👦	family: man, boy, boy	child family man
👨‍👧	family: man, girl	child family man
👨‍👧‍👦	family: man, girl, boy	child family girl
👨‍👧‍👧	family: man, girl, girl	child family man
👩‍👦	family: woman, boy	child family woman
👩‍👦‍👦	family: woman, boy, boy	child family woman
👩‍👧	family: woman, girl	child family woman
👩‍👧‍👦	family: woman, girl, boy	child family girl
👩‍👧‍👧	family: woman, girl, girl	child family woman
🗣️	speaking head	face silhouette speak
👤	bust in silhouette	mysterious shadow
👥	busts in silhouette	bff bust everyone
🫂	people hugging	comfort embrace farewell
👪	family	child
👣	footprints	barefoot clothing footprint`,
  nature: `
🐵	monkey face	animal banana
🐒	monkey	animal banana
🦍	gorilla	animal
🦧	orangutan	animal ape monkey
🐶	dog face	adorbs animal pet
🐕	dog	animal animals dogs
🦮	guide dog	accessibility animal blind
🐕‍🦺	service dog	accessibility animal assistance
🐩	poodle	animal dog fluffy
🐺	wolf	animal face
🦊	fox	animal face
🦝	raccoon	animal curious sly
🐱	cat face	animal kitten kitty
🐈	cat	animal animals cats
🐈‍⬛	black cat	animal feline halloween
🦁	lion	Leo alpha animal
🐯	tiger face	animal big cat
🐅	tiger	animal big cat
🐆	leopard	animal big cat
🐴	horse face	animal dressage equine
🐎	horse	animal equestrian farm
🦄	unicorn	face
🦓	zebra	animal stripe
🦌	deer	animal
🦬	bison	animal buffalo herd
🐮	cow face	animal farm milk
🐂	ox	Taurus animal animals
🐃	water buffalo	animal zoo
🐄	cow	animal animals farm
🐷	pig face	animal bacon farm
🐖	pig	animal bacon farm
🐗	boar	animal pig
🐽	pig nose	animal face farm
🐏	ram	Aries animal horns
🐑	ewe	animal baa farm
🐐	goat	Capricorn animal farm
🐪	camel	animal desert dromedary
🐫	two-hump camel	animal bactrian desert
🦙	llama	alpaca animal guanaco
🦒	giraffe	animal spots
🐘	elephant	animal
🦣	mammoth	animal extinction large
🦏	rhinoceros	animal
🦛	hippopotamus	animal hippo
🐭	mouse face	animal
🐁	mouse	animal animals
🐀	rat	animal
🐹	hamster	animal face pet
🐰	rabbit face	animal bunny pet
🐇	rabbit	animal bunny pet
🐿️	chipmunk	animal squirrel
🦫	beaver	animal dam teeth
🦔	hedgehog	animal spiny
🦇	bat	animal vampire
🐻	bear	animal face grizzly
🐻‍❄️	polar bear	animal arctic white
🐨	koala	animal australia bear
🐼	panda	animal bamboo face
🦥	sloth	lazy slow
🦦	otter	animal fishing playful
🦨	skunk	animal stink
🦘	kangaroo	animal joey jump
🦡	badger	animal honey pester
🐾	paw prints	feet paws print
🦃	turkey	bird gobble thanksgiving
🐔	chicken	animal bird ornithology
🐓	rooster	animal bird ornithology
🐣	hatching chick	animal baby bird
🐤	baby chick	animal bird ornithology
🐥	front-facing baby chick	animal bird newborn
🐦	bird	animal ornithology
🐧	penguin	animal antarctica bird
🕊️	dove	bird fly ornithology
🦅	eagle	animal bird ornithology
🦆	duck	animal bird ornithology
🦢	swan	animal bird cygnet
🦉	owl	animal bird ornithology
🦤	dodo	animal bird extinction
🪶	feather	bird flight light
🦩	flamingo	animal bird flamboyant
🦚	peacock	animal bird colorful
🦜	parrot	animal bird ornithology
🐸	frog	animal face
🐊	crocodile	animal zoo
🐢	turtle	animal terrapin tortoise
🦎	lizard	animal reptile
🐍	snake	Ophiuchus animal bearer
🐲	dragon face	animal fairy fairytale
🐉	dragon	animal fairy fairytale
🦕	sauropod	brachiosaurus brontosaurus dinosaur
🦖	T-Rex	Rex T Tyrannosaurus
🐳	spouting whale	animal beach face
🐋	whale	animal beach ocean
🐬	dolphin	animal beach flipper
🦭	seal	animal lion ocean
🐟	fish	Pisces animal dinner
🐠	tropical fish	animal fishes
🐡	blowfish	animal fish
🦈	shark	animal fish
🐙	octopus	animal creature ocean
🐚	spiral shell	animal beach conch
🪸	coral	change climate ocean
🦀	crab	Cancer zodiac
🦞	lobster	animal bisque claws
🦐	shrimp	food shellfish small
🦑	squid	animal food mollusk
🦪	oyster	diving pearl
🐌	snail	animal escargot garden
🦋	butterfly	insect pretty
🐛	bug	animal garden insect
🐜	ant	animal garden insect
🐝	honeybee	animal bee bumblebee
🪲	beetle	animal bug insect
🐞	lady beetle	animal garden insect
🦗	cricket	Orthoptera animal bug
🪳	cockroach	animal insect pest
🕷️	spider	animal insect
🕸️	spider web
🦂	scorpion	Scorpio Scorpius zodiac
🦟	mosquito	bite disease fever
🪰	fly	animal disease insect
🪱	worm	animal annelid earthworm
🦠	microbe	amoeba bacteria science
💐	bouquet	anniversary birthday date
🌸	cherry blossom	flower plant spring
💮	white flower
🪷	lotus	Buddhism Hinduism beauty
🏵️	rosette	plant
🌹	rose	beauty elegant flower
🥀	wilted flower	dying
🌺	hibiscus	flower plant
🌻	sunflower	flower outdoors plant
🌼	blossom	buttercup dandelion flower
🌷	tulip	blossom flower growth
🌱	seedling	plant sapling sprout
🪴	potted plant	decor grow house
🌲	evergreen tree	christmas forest pine
🌳	deciduous tree	forest green habitat
🌴	palm tree	beach plant tropical
🌵	cactus	desert drought nature
🌾	sheaf of rice	ear grain grains
🌿	herb	leaf plant
☘️	shamrock	irish plant
🍀	four leaf clover	4 four-leaf irish
🍁	maple leaf	falling
🍂	fallen leaf	autumn fall falling
🍃	leaf fluttering in wind	blow flutter
🪹	empty nest	branch home nesting
🪺	nest with eggs	bird branch egg
🍄	mushroom	fungus toadstool`,
  food: `
🍇	grapes	Dionysus fruit grape
🍈	melon	cantaloupe fruit
🍉	watermelon	fruit
🍊	tangerine	c citrus fruit
🍋	lemon	citrus fruit sour
🍌	banana	fruit potassium
🍍	pineapple	colada fruit pina
🥭	mango	food fruit tropical
🍎	red apple	diet food fruit
🍏	green apple	fruit
🍐	pear	fruit
🍑	peach	fruit
🍒	cherries	berries cherry fruit
🍓	strawberry	berry fruit
🫐	blueberries	berries berry bilberry
🥝	kiwi fruit	food
🍅	tomato	food fruit vegetable
🫒	olive	food
🥥	coconut	colada palm piña
🥑	avocado	food fruit
🍆	eggplant	aubergine vegetable
🥔	potato	food vegetable
🥕	carrot	food vegetable
🌽	ear of corn	crops farm maize
🌶️	hot pepper
🫑	bell pepper	capsicum food vegetable
🥒	cucumber	food pickle vegetable
🥬	leafy green	bok burgers cabbage
🥦	broccoli	cabbage wild
🧄	garlic	flavoring
🧅	onion	flavoring
🥜	peanuts	food nut peanut
🫘	beans	food kidney legume
🌰	chestnut	almond plant
🍞	bread	carbs food grain
🥐	croissant	bread breakfast crescent
🥖	baguette bread	food french
🫓	flatbread	arepa bread food
🥨	pretzel	convoluted twisted
🥯	bagel	bakery bread breakfast
🥞	pancakes	breakfast crêpe food
🧇	waffle	breakfast indecisive iron
🧀	cheese wedge
🍖	meat on bone
🍗	poultry leg	bone chicken drumstick
🥩	cut of meat	chop lambchop porkchop
🥓	bacon	breakfast food meat
🍔	hamburger	burger eat fast
🍟	french fries	fast food
🍕	pizza	cheese food hungry
🌭	hot dog	frankfurter hotdog sausage
🥪	sandwich	bread
🌮	taco	mexican
🌯	burrito	mexican wrap
🫔	tamale	food mexican pamonha
🥙	stuffed flatbread	falafel food gyro
🧆	falafel	chickpea meatball
🥚	egg	breakfast food
🍳	cooking	breakfast easy egg
🥘	shallow pan of food	casserole paella
🍲	pot of food	soup stew
🫕	fondue	cheese chocolate food
🥣	bowl with spoon	breakfast cereal congee
🥗	green salad	food
🍿	popcorn	corn movie pop
🧈	butter	dairy
🧂	salt	condiment flavor mad
🥫	canned food	can
🍱	bento box	food
🍘	rice cracker	food
🍙	rice ball	Japanese food
🍚	cooked rice	food
🍛	curry rice	food
🍜	steaming bowl	chopsticks food noodle
🍝	spaghetti	food meatballs pasta
🍠	roasted sweet potato	food
🍢	oden	food kebab restaurant
🍣	sushi	food
🍤	fried shrimp	prawn tempura
🍥	fish cake with swirl	food pastry restaurant
🥮	moon cake	autumn festival yuèbǐng
🍡	dango	Japanese dessert skewer
🥟	dumpling	empanada gyōza jiaozi
🥠	fortune cookie	prophecy
🥡	takeout box	chopsticks delivery food
🍦	soft ice cream	dessert food icecream
🍧	shaved ice	dessert restaurant sweet
🍨	ice cream	dessert food restaurant
🍩	doughnut	breakfast dessert donut
🍪	cookie	chip chocolate dessert
🎂	birthday cake	bday celebration dessert
🍰	shortcake	cake dessert pastry
🧁	cupcake	bakery dessert sprinkles
🥧	pie	apple filling fruit
🍫	chocolate bar	candy dessert halloween
🍬	candy	cavities dessert halloween
🍭	lollipop	candy dessert food
🍮	custard	dessert pudding sweet
🍯	honey pot	barrel bear food
🍼	baby bottle	babies birth born
🥛	glass of milk	drink
☕	hot beverage	cafe caffeine chai
🫖	teapot	brew drink food
🍵	teacup without handle	beverage cup drink
🍶	sake	bar beverage bottle
🍾	bottle with popping cork	bar drink
🍷	wine glass	alcohol bar beverage
🍸	cocktail glass	alcohol bar booze
🍹	tropical drink	alcohol bar booze
🍺	beer mug	alcohol ale bar
🍻	clinking beer mugs	alcohol bar booze
🥂	clinking glasses	celebrate clink drink
🥃	tumbler glass	liquor scotch shot
🫗	pouring liquid	accident drink empty
🥤	cup with straw	drink juice malt
🧋	bubble tea	boba food milk
🧃	beverage box	juice straw sweet
🧉	mate	drink
🧊	ice	cold cube iceberg
🥢	chopsticks	hashi jeotgarak kuaizi
🍽️	fork and knife with plate	cooking dinner eat
🍴	fork and knife	breakfast breaky cooking
🥄	spoon	eat tableware
🔪	kitchen knife	chef cooking hocho
🫙	jar	condiment container empty
🏺	amphora	Aquarius cooking drink`,
  travel: `
🌍	globe showing Europe-Africa	Africa Europe earth
🌎	globe showing Americas	earth world
🌏	globe showing Asia-Australia	Asia Australia earth
🌐	globe with meridians	earth internet web
🗺️	world map
🗾	map of Japan
🧭	compass	direction magnetic navigation
🏔️	snow-capped mountain	cold snow
⛰️	mountain
🌋	volcano	eruption mountain nature
🗻	mount fuji	mountain nature
🏕️	camping
🏖️	beach with umbrella
🏜️	desert
🏝️	desert island
🏞️	national park
🏟️	stadium
🏛️	classical building
🏗️	building construction	crane
🧱	brick	bricks clay mortar
🪨	rock	boulder heavy solid
🪵	wood	log lumber timber
🛖	hut	home house roundhouse
🏘️	houses	house
🏚️	derelict house	home
🏠	house	building country heart
🏡	house with garden	building country heart
🏢	office building	city cubical job
🏣	Japanese post office	building
🏤	post office	European building
🏥	hospital	building doctor medicine
🏦	bank	building
🏨	hotel	building
🏩	love hotel	building
🏪	convenience store	24 building hours
🏫	school	building
🏬	department store	building
🏭	factory	building
🏯	Japanese castle	building
🏰	castle	European building
💒	wedding	chapel hitched nuptials
🗼	Tokyo tower
🗽	Statue of Liberty	liberty new ny
⛪	church	Christian bless chapel
🕌	mosque	Muslim islam masjid
🛕	hindu temple
🕍	synagogue	Jew Jewish judaism
⛩️	shinto shrine	religion
🕋	kaaba	Muslim hajj islam
⛲	fountain
⛺	tent	camping
🌁	foggy	fog
🌃	night with stars	star
🏙️	cityscape	city
🌄	sunrise over mountains	morning sun
🌅	sunrise	morning nature sun
🌆	cityscape at dusk	building city evening
🌇	sunset	building dusk sun
🌉	bridge at night
♨️	hot springs	hotsprings steaming
🎠	carousel horse	entertainment
🛝	playground slide	amusement park play
🎡	ferris wheel	amusement park theme
🎢	roller coaster	amusement park theme
💈	barber pole	cut fresh haircut
🎪	circus tent
🚂	locomotive	caboose engine railway
🚃	railway car	electric train tram
🚄	high-speed train	railway shinkansen speed
🚅	bullet train	high-speed nose railway
🚆	train	arrived choo railway
🚇	metro	subway travel
🚈	light rail	arrived monorail railway
🚉	station	railway train
🚊	tram	trolleybus
🚝	monorail	vehicle
🚞	mountain railway	car trip
🚋	tram car	bus trolley trolleybus
🚌	bus	school vehicle
🚍	oncoming bus	cars
🚎	trolleybus	bus tram trolley
🚐	minibus	bus drive van
🚑	ambulance	emergency vehicle
🚒	fire engine	truck
🚓	police car	5–0 cops patrol
🚔	oncoming police car
🚕	taxi	cab cabbie car
🚖	oncoming taxi	cab cabbie cars
🚗	automobile	car driving vehicle
🚘	oncoming automobile	car cars drove
🚙	sport utility vehicle	car drive recreational
🛻	pickup truck	automobile car flatbed
🚚	delivery truck	car drive vehicle
🚛	articulated lorry	car drive move
🚜	tractor	vehicle
🏎️	racing car	zoom
🏍️	motorcycle	racing
🛵	motor scooter
🦽	manual wheelchair	accessibility
🦼	motorized wheelchair	accessibility
🛺	auto rickshaw	tuk
🚲	bicycle	bike class cycle
🛴	kick scooter
🛹	skateboard	board skate skater
🛼	roller skate	blades skates sport
🚏	bus stop	busstop
🛣️	motorway	highway road
🛤️	railway track	train
🛢️	oil drum
⛽	fuel pump	diesel fuelpump gas
🛞	wheel	car circle tire
🚨	police car light	alarm alert beacon
🚥	horizontal traffic light	intersection signal stop
🚦	vertical traffic light	drove intersection signal
🛑	stop sign	octagonal
🚧	construction	barrier
⚓	anchor	ship tool
🛟	ring buoy	float life lifesaver
⛵	sailboat	boat resort sailing
🛶	canoe	boat
🚤	speedboat	billionaire boat lake
🛳️	passenger ship
⛴️	ferry	boat passenger
🛥️	motor boat	motorboat
🚢	ship	boat passenger travel
✈️	airplane	aeroplane fly flying
🛩️	small airplane	aeroplane plane
🛫	airplane departure	aeroplane check-in departures
🛬	airplane arrival	aeroplane arrivals arriving
🪂	parachute	hang-glide parasail skydive
💺	seat	chair
🚁	helicopter	copter roflcopter travel
🚟	suspension railway
🚠	mountain cableway	cable gondola lift
🚡	aerial tramway	cable car gondola
🛰️	satellite	space
🚀	rocket	launch rockets space
🛸	flying saucer	UFO aliens extra
🛎️	bellhop bell	hotel
🧳	luggage	bag packing roller
⌛	hourglass done	sand time timer
⏳	hourglass not done	flowing hours sand
⌚	watch	clock time
⏰	alarm clock	hours hrs late
⏱️	stopwatch	clock time
⏲️	timer clock
🕰️	mantelpiece clock	time
🕛	twelve o’clock	12 12:00 clock
🕧	twelve-thirty	12 12:30 30
🕐	one o’clock	1 1:00 clock
🕜	one-thirty	1 1:30 30
🕑	two o’clock	2 2:00 clock
🕝	two-thirty	2 2:30 30
🕒	three o’clock	3 3:00 clock
🕞	three-thirty	3 30 3:30
🕓	four o’clock	4 4:00 clock
🕟	four-thirty	30 4 4:30
🕔	five o’clock	5 5:00 clock
🕠	five-thirty	30 5 5:30
🕕	six o’clock	6 6:00 clock
🕡	six-thirty	30 6 6:30
🕖	seven o’clock	0 7 7:00
🕢	seven-thirty	30 7 7:30
🕗	eight o’clock	8 8:00 clock
🕣	eight-thirty	30 8 8:30
🕘	nine o’clock	9 9:00 clock
🕤	nine-thirty	30 9 9:30
🕙	ten o’clock	0 10 10:00
🕥	ten-thirty	10 10:30 30
🕚	eleven o’clock	11 11:00 clock
🕦	eleven-thirty	11 11:30 30
🌑	new moon	dark space
🌒	waxing crescent moon	dreams space
🌓	first quarter moon	space
🌔	waxing gibbous moon	space
🌕	full moon	space
🌖	waning gibbous moon	space
🌗	last quarter moon	space
🌘	waning crescent moon	space
🌙	crescent moon	ramadan space
🌚	new moon face	space
🌛	first quarter moon face	space
🌜	last quarter moon face	dreams
🌡️	thermometer	weather
☀️	sun	bright rays space
🌝	full moon face	bright
🌞	sun with face	beach bright day
🪐	ringed planet	saturn saturnine
⭐	star	astronomy medium stars
🌟	glowing star	glittery glow night
🌠	shooting star	falling night space
🌌	milky way	space
☁️	cloud	weather
⛅	sun behind cloud	cloudy weather
⛈️	cloud with lightning and rain	thunder thunderstorm
🌤️	sun behind small cloud	weather
🌥️	sun behind large cloud	weather
🌦️	sun behind rain cloud	weather
🌧️	cloud with rain	weather
🌨️	cloud with snow	cold weather
🌩️	cloud with lightning	weather
🌪️	tornado	cloud weather whirlwind
🌫️	fog	cloud weather
🌬️	wind face	blow cloud
🌀	cyclone	dizzy hurricane twister
🌈	rainbow	gay genderqueer glbt
🌂	closed umbrella	clothing rain
☂️	umbrella	clothing rain
☔	umbrella with rain drops	clothing drop weather
⛱️	umbrella on ground	rain sun
⚡	high voltage	danger electric electricity
❄️	snowflake	cold snow weather
☃️	snowman	cold man snow
⛄	snowman without snow	cold man
☄️	comet	space
🔥	fire	af burn flame
💧	droplet	cold comic drop
🌊	water wave	nature ocean surf`,
  activities: `
🎃	jack-o-lantern	celebration halloween jack
🎄	Christmas tree	celebration
🎆	fireworks	boom celebration entertainment
🎇	sparkler	boom celebration fireworks
🧨	firecracker	dynamite explosive fire
✨	sparkles	* magic sparkle
🎈	balloon	birthday celebrate celebration
🎉	party popper	awesome birthday celebrate
🎊	confetti ball	celebrate celebration party
🎋	tanabata tree	Japanese banner celebration
🎍	pine decoration	Japanese bamboo celebration
🎎	Japanese dolls	celebration doll festival
🎏	carp streamer	celebration
🎐	wind chime	bell celebration
🎑	moon viewing ceremony	celebration
🧧	red envelope	gift good hóngbāo
🎀	ribbon	celebration
🎁	wrapped gift	birthday bow box
🎗️	reminder ribbon	celebration
🎟️	admission tickets	ticket
🎫	ticket	admission stub
🎖️	military medal	award celebration
🏆	trophy	champion champs prize
🏅	sports medal	award gold winner
🥇	1st place medal	first gold
🥈	2nd place medal	second silver
🥉	3rd place medal	bronze third
⚽	soccer ball	football futbol sport
⚾	baseball	ball sport
🥎	softball	ball glove sports
🏀	basketball	ball hoop sport
🏐	volleyball	ball game
🏈	american football	ball bowl sport
🏉	rugby football	ball sport
🎾	tennis	ball racquet sport
🥏	flying disc	ultimate
🎳	bowling	ball game sport
🏏	cricket game	ball bat
🏑	field hockey	ball game stick
🏒	ice hockey	game puck stick
🥍	lacrosse	ball goal sports
🏓	ping pong	ball bat game
🏸	badminton	birdie game racquet
🥊	boxing glove
🥋	martial arts uniform	judo karate taekwondo
🥅	goal net
⛳	flag in hole	golf sport
⛸️	ice skate	skating
🎣	fishing pole	entertainment fish sport
🤿	diving mask	scuba snorkeling
🎽	running shirt	athletics sash
🎿	skis	ski snow sport
🛷	sled	luge sledge sleigh
🥌	curling stone	game rock
🎯	bullseye	bull dart direct
🪀	yo-yo	fluctuate toy
🪁	kite	fly soar
🔫	water pistol	gun handgun revolver
🎱	pool 8 ball	8ball billiard eight
🔮	crystal ball	fairy fairytale fantasy
🪄	magic wand	magician witch wizard
🎮	video game	controller entertainment
🕹️	joystick	game video videogame
🎰	slot machine	casino gamble gambling
🎲	game die	dice entertainment
🧩	puzzle piece	clue interlocking jigsaw
🧸	teddy bear	plaything plush stuffed
🪅	piñata	candy celebrate celebration
🪩	mirror ball	dance disco glitter
🪆	nesting dolls	babooshka baboushka babushka
♠️	spade suit	card game
♥️	heart suit	card emotion game
♦️	diamond suit	card game
♣️	club suit	card clubs game
♟️	chess pawn	dupe expendable
🃏	joker	card game wildcard
🀄	mahjong red dragon	game
🎴	flower playing cards	Japanese card game
🎭	performing arts	actor actress art
🖼️	framed picture	art frame museum
🎨	artist palette	art artsy arty
🧵	thread	needle sewing spool
🪡	sewing needle	embroidery sew stitches
🧶	yarn	ball crochet knit
🪢	knot	cord rope tangled`,
  objects: `
👓	glasses	clothing eye eyeglasses
🕶️	sunglasses	dark eye eyewear
🥽	goggles	dive eye protection
🥼	lab coat	clothes doctor dr
🦺	safety vest	emergency
👔	necktie	clothing employed serious
👕	t-shirt	blue casual clothes
👖	jeans	blue casual clothes
🧣	scarf	bundle cold neck
🧤	gloves	hand
🧥	coat	brr bundle cold
🧦	socks	stocking
👗	dress	clothes clothing dressed
👘	kimono	clothing comfortable
🥻	sari	clothing dress
🩱	one-piece swimsuit	bathing suit
🩲	briefs	bathing one-piece suit
🩳	shorts	bathing pants suit
👙	bikini	bathing beach clothing
👚	woman’s clothes	blouse clothing collar
👛	purse	clothes clothing coin
👜	handbag	bag clothes clothing
👝	clutch bag	clothes clothing dress
🛍️	shopping bags	bag hotel
🎒	backpack	backpacking bag bookbag
🩴	thong sandal	beach flip flop
👞	man’s shoe	brown clothes clothing
👟	running shoe	athletic clothes clothing
🥾	hiking boot	backpacking brown camping
🥿	flat shoe	ballet comfy flats
👠	high-heeled shoe	clothes clothing dress
👡	woman’s sandal	clothing shoe woman
🩰	ballet shoes	dance
👢	woman’s boot	clothes clothing dress
👑	crown	clothing family king
👒	woman’s hat	clothes clothing garden
🎩	top hat	clothes clothing fancy
🎓	graduation cap	celebration clothing education
🧢	billed cap	baseball bent dad
🪖	military helmet	army soldier war
⛑️	rescue worker’s helmet	aid cross face
📿	prayer beads	clothing necklace religion
💄	lipstick	cosmetics date makeup
💍	ring	diamond engaged engagement
💎	gem stone	diamond engagement jewel
🔇	muted speaker	mute quiet silent
🔈	speaker low volume	soft sound
🔉	speaker medium volume	sound
🔊	speaker high volume	loud music sound
📢	loudspeaker	address communication loud
📣	megaphone	cheering sound
📯	postal horn	post
🔔	bell	break church sound
🔕	bell with slash	forbidden mute no
🎼	musical score	music note
🎵	musical note	music sound
🎶	musical notes	music note sound
🎙️	studio microphone	mic music
🎚️	level slider	music
🎛️	control knobs	music
🎤	microphone	karaoke mic music
🎧	headphone	earbud sound
📻	radio	entertainment tbt video
🎷	saxophone	instrument music sax
🎺	trumpet	instrument music
🪗	accordion	box concertina instrument
🎸	guitar	instrument music strat
🎹	musical keyboard	instrument music piano
🎻	violin	instrument music
🪕	banjo	music stringed
🥁	drum	drumsticks music
🪘	long drum	beat conga instrument
📱	mobile phone	cell communication telephone
📲	mobile phone with arrow	build call cell
☎️	telephone	phone
📞	telephone receiver	communication phone voip
📟	pager	communication
📠	fax machine	communication
🔋	battery
🪫	low battery	drained electronic energy
🔌	electric plug	electricity
💻	laptop	computer office pc
🖥️	desktop computer	monitor
🖨️	printer	computer
⌨️	keyboard	computer
🖱️	computer mouse
🖲️	trackball	computer
💽	computer disk	minidisk optical
💾	floppy disk	computer
💿	optical disk	CD blu-ray computer
📀	dvd	Blu-ray DVD cd
🧮	abacus	calculation calculator
🎥	movie camera	bollywood cinema film
🎞️	film frames	cinema movie
📽️	film projector	cinema movie video
🎬	clapper board	action movie
📺	television	tv video
📷	camera	photo selfie snap
📸	camera with flash	video
📹	video camera	camcorder tbt
📼	videocassette	old school tape
🔍	magnifying glass tilted left	lab left-pointing science
🔎	magnifying glass tilted right	contact lab right-pointing
🕯️	candle	light
💡	light bulb	comic electric idea
🔦	flashlight	electric light tool
🏮	red paper lantern	bar light restaurant
🪔	diya lamp	light oil
📔	notebook with decorative cover	book decorated education
📕	closed book	education
📖	open book	education fantasy knowledge
📗	green book	education fantasy library
📘	blue book	education fantasy library
📙	orange book	education fantasy library
📚	books	book education fantasy
📓	notebook
📒	ledger	notebook
📃	page with curl	document paper
📜	scroll	paper
📄	page facing up	document paper
📰	newspaper	communication news paper
🗞️	rolled-up newspaper	news paper rolled
📑	bookmark tabs	mark marker
🔖	bookmark	mark
🏷️	label	tag
🪙	coin	dollar euro gold
💰	money bag	bank bet billion
💴	yen banknote	bank bill currency
💵	dollar banknote	bank bill currency
💶	euro banknote	100 bank bill
💷	pound banknote	bank bill billion
💸	money with wings	bank banknote bill
💳	credit card	bank cash charge
🧾	receipt	accounting bookkeeping evidence
💹	chart increasing with yen	bank currency graph
✉️	envelope	e-mail email letter
📧	e-mail	email letter mail
📨	incoming envelope	delivering e-mail email
📩	envelope with arrow	communication down e-mail
📤	outbox tray	box email letter
📥	inbox tray	box email letter
📦	package	box communication delivery
📫	closed mailbox with raised flag	communication mail postbox
📪	closed mailbox with lowered flag	mail postbox
📬	open mailbox with raised flag	mail postbox
📭	open mailbox with lowered flag	mail postbox
📮	postbox	mail mailbox
🗳️	ballot box with ballot
✏️	pencil
✒️	black nib	pen
🖋️	fountain pen
🖊️	pen	ballpoint
🖌️	paintbrush	painting
🖍️	crayon
📝	memo	communication media notes
💼	briefcase	office
📁	file folder
📂	open file folder
🗂️	card index dividers
📅	calendar	date
📆	tear-off calendar
🗒️	spiral notepad	note pad
🗓️	spiral calendar	pad
📇	card index	old rolodex school
📈	chart increasing	data graph growth
📉	chart decreasing	data down downward
📊	bar chart	data graph
📋	clipboard	do list notes
📌	pushpin	collage pin
📍	round pushpin	location map pin
📎	paperclip
🖇️	linked paperclips	link paperclip
📏	straight ruler	angle edge math
📐	triangular ruler	angle math rule
✂️	scissors	cut cutting paper
🗃️	card file box
🗄️	file cabinet	filing paper
🗑️	wastebasket	can garbage trash
🔒	locked	closed lock private
🔓	unlocked	cracked lock open
🔏	locked with pen	ink lock nib
🔐	locked with key	bike closed lock
🔑	key	keys lock major
🗝️	old key	clue lock
🔨	hammer	home improvement repairs
🪓	axe	ax chop hatchet
⛏️	pick	hammer mining tool
⚒️	hammer and pick	tool
🛠️	hammer and wrench	spanner tool
🗡️	dagger	knife weapon
⚔️	crossed swords	weapon
💣	bomb	boom comic dangerous
🪃	boomerang	rebound repercussion weapon
🏹	bow and arrow	Sagittarius archer archery
🛡️	shield	weapon
🪚	carpentry saw	carpenter cut lumber
🔧	wrench	home improvement spanner
🪛	screwdriver	flathead handy screw
🔩	nut and bolt	home improvement tool
⚙️	gear	cog cogwheel tool
🗜️	clamp	compress tool vice
⚖️	balance scale	Libra justice scales
🦯	white cane	accessibility blind probing
🔗	link	links
⛓️	chains	chain
🪝	hook	catch crook curve
🧰	toolbox	box chest mechanic
🧲	magnet	attraction horseshoe magnetic
🪜	ladder	climb rung step
⚗️	alembic	chemistry tool
🧪	test tube	chemist chemistry experiment
🧫	petri dish	bacteria biologist biology
🧬	dna	biologist evolution gene
🔬	microscope	experiment lab science
🔭	telescope	contact extraterrestrial science
📡	satellite antenna	aliens contact dish
💉	syringe	doctor flu medicine
🩸	drop of blood	bleed donation injury
💊	pill	doctor drugs medicated
🩹	adhesive bandage
🩼	crutch	aid cane disability
🩺	stethoscope	doctor heart medicine
🩻	x-ray	bones doctor medical
🚪	door	back closet front
🛗	elevator	accessibility hoist lift
🪞	mirror	makeup reflection reflector
🪟	window	air frame fresh
🛏️	bed	hotel sleep
🛋️	couch and lamp	hotel
🪑	chair	seat sit
🚽	toilet	bathroom
🪠	plunger	cup force plumber
🚿	shower	water
🛁	bathtub	bath
🪤	mouse trap	bait cheese lure
🪒	razor	sharp shave
🧴	lotion bottle	moisturizer shampoo sunscreen
🧷	safety pin	diaper punk rock
🧹	broom	cleaning sweeping witch
🧺	basket	farming laundry picnic
🧻	roll of paper	toilet towels
🪣	bucket	cask pail vat
🧼	soap	bar bathing clean
🫧	bubbles	bubble burp clean
🪥	toothbrush	bathroom brush clean
🧽	sponge	absorbing cleaning porous
🧯	fire extinguisher	extinguish quench
🛒	shopping cart	trolley
🚬	cigarette	smoking
⚰️	coffin	dead death vampire
🪦	headstone	cemetery dead grave
⚱️	funeral urn	ashes death
🧿	nazar amulet	bead blue charm
🪬	hamsa	Fatima Mary Miriam
🗿	moai	face moyai statue
🪧	placard	card demonstration notice
🪪	identification card	ID credentials document`,
  symbols: `
🏧	ATM sign	automated bank cash
🚮	litter in bin sign	litterbin
🚰	potable water	drinking
♿	wheelchair symbol	access handicap
🚹	men’s room	WC bathroom lavatory
🚺	women’s room	WC bathroom lavatory
🚻	restroom	WC bathroom lavatory
🚼	baby symbol	changing
🚾	water closet	WC bathroom lavatory
🛂	passport control
🛃	customs	packing
🛄	baggage claim	arrived bags case
🛅	left luggage	baggage case locker
⚠️	warning	caution
🚸	children crossing	child pedestrian traffic
⛔	no entry	do fail forbidden
🚫	prohibited	entry forbidden no
🚳	no bicycles	bicycle bike forbidden
🚭	no smoking	forbidden not prohibited
🚯	no littering	forbidden litter not
🚱	non-potable water	dry non-drinking prohibited
🚷	no pedestrians	forbidden not pedestrian
📵	no mobile phones	cell forbidden not
🔞	no one under eighteen	18 age forbidden
☢️	radioactive	sign
☣️	biohazard	sign
⬆️	up arrow	cardinal direction north
↗️	up-right arrow	direction intercardinal northeast
➡️	right arrow	cardinal direction east
↘️	down-right arrow	direction intercardinal southeast
⬇️	down arrow	cardinal direction south
↙️	down-left arrow	direction intercardinal southwest
⬅️	left arrow	cardinal direction west
↖️	up-left arrow	direction intercardinal northwest
↕️	up-down arrow
↔️	left-right arrow
↩️	right arrow curving left
↪️	left arrow curving right
⤴️	right arrow curving up
⤵️	right arrow curving down
🔃	clockwise vertical arrows	arrow refresh reload
🔄	counterclockwise arrows button	again anticlockwise arrow
🔙	BACK arrow
🔚	END arrow
🔛	ON! arrow	mark
🔜	SOON arrow	brb omw
🔝	TOP arrow	homie up
🛐	place of worship	pray religion
⚛️	atom symbol	atheist
🕉️	om	Hindu religion
✡️	star of David	Jew Jewish judaism
☸️	wheel of dharma	Buddhist religion
☯️	yin yang	difficult lives religion
✝️	latin cross	Christian christ religion
☦️	orthodox cross	Christian religion
☪️	star and crescent	Muslim islam ramadan
☮️	peace symbol	healing peaceful
🕎	menorah	candelabrum candlestick hanukkah
🔯	dotted six-pointed star	fortune jewish judaism
♈	Aries	horoscope ram zodiac
♉	Taurus	bull horoscope ox
♊	Gemini	horoscope twins zodiac
♋	Cancer	crab horoscope zodiac
♌	Leo	horoscope lion zodiac
♍	Virgo	horoscope zodiac
♎	Libra	balance horoscope justice
♏	Scorpio	Scorpius horoscope scorpion
♐	Sagittarius	archer horoscope zodiac
♑	Capricorn	goat horoscope zodiac
♒	Aquarius	bearer horoscope water
♓	Pisces	fish horoscope zodiac
⛎	Ophiuchus	bearer serpent snake
🔀	shuffle tracks button	arrow crossed
🔁	repeat button	arrow clockwise
🔂	repeat single button	arrow clockwise once
▶️	play button	arrow right triangle
⏩	fast-forward button	arrow double fast
⏭️	next track button	arrow scene triangle
⏯️	play or pause button	arrow right triangle
◀️	reverse button	arrow left triangle
⏪	fast reverse button	arrow double rewind
⏮️	last track button	arrow previous scene
🔼	upwards button	arrow red up
⏫	fast up button	arrow double
🔽	downwards button	arrow down red
⏬	fast down button	arrow double
⏸️	pause button	bar double vertical
⏹️	stop button	square
⏺️	record button	circle
⏏️	eject button
🎦	cinema	camera film movie
🔅	dim button	brightness low
🔆	bright button	brightness light
📶	antenna bars	bar cell communication
📳	vibration mode	cell communication mobile
📴	mobile phone off	cell telephone
♀️	female sign	woman
♂️	male sign	man
⚧️	transgender symbol
✖️	multiply	cancel multiplication sign
➕	plus	+
➖	minus	- heavy math
➗	divide	division heavy math
🟰	heavy equals sign	answer equal equality
♾️	infinity	forever unbounded universal
‼️	double exclamation mark	! !! bangbang
⁉️	exclamation question mark	! !? ?
❓	red question mark	? punctuation
❔	white question mark	? outlined punctuation
❕	white exclamation mark	! bang outlined
❗	red exclamation mark	! bang punctuation
〰️	wavy dash	punctuation
💱	currency exchange	bank money
💲	heavy dollar sign	billion cash charge
⚕️	medical symbol	aesculapius medicine staff
♻️	recycling symbol	recycle
⚜️	fleur-de-lis	knights
🔱	trident emblem	anchor poseidon ship
📛	name badge
🔰	Japanese symbol for beginner	chevron green leaf
⭕	hollow red circle	heavy large o
✅	check mark button	checked checkmark complete
☑️	check box with check	ballot checked done
✔️	check mark	checked checkmark done
❌	cross mark	cancel multiplication multiply
❎	cross mark button	multiplication multiply square
➰	curly loop	curl
➿	double curly loop	curl
〽️	part alternation mark
✳️	eight-spoked asterisk	*
✴️	eight-pointed star	*
❇️	sparkle	*
©️	copyright	C
®️	registered	R
™️	trade mark	TM trademark
#️⃣	keycap: #	keycap
*️⃣	keycap: *	keycap
0️⃣	keycap: 0	keycap zero
1️⃣	keycap: 1	keycap one
2️⃣	keycap: 2	keycap two
3️⃣	keycap: 3	keycap three
4️⃣	keycap: 4	four keycap
5️⃣	keycap: 5	five keycap
6️⃣	keycap: 6	keycap six
7️⃣	keycap: 7	keycap seven
8️⃣	keycap: 8	eight keycap
9️⃣	keycap: 9	keycap nine
🔟	keycap: 10	keycap
🔠	input latin uppercase	ABCD letters
🔡	input latin lowercase	abcd letters
🔢	input numbers	1234
🔣	input symbols	% & ♪
🔤	input latin letters	abc alphabet
🅰️	A button (blood type)	blood type
🆎	AB button (blood type)	blood type
🅱️	B button (blood type)	blood type
🆑	CL button
🆒	COOL button
🆓	FREE button
ℹ️	information	I
🆔	ID button	identity
Ⓜ️	circled M	circle
🆕	NEW button
🆖	NG button
🅾️	O button (blood type)	blood type
🆗	OK button	okay
🅿️	P button	parking
🆘	SOS button	help
🆙	UP! button	UP mark
🆚	VS button	versus
🈁	Japanese “here” button	here katakana
🈂️	Japanese “service charge” button	charge katakana service
🈷️	Japanese “monthly amount” button	amount ideograph monthly
🈶	Japanese “not free of charge” button	charge ideograph not
🈯	Japanese “reserved” button	ideograph reserved
🉐	Japanese “bargain” button	bargain ideograph
🈹	Japanese “discount” button	discount ideograph
🈚	Japanese “free of charge” button	charge free ideograph
🈲	Japanese “prohibited” button	ideograph prohibited
🉑	Japanese “acceptable” button	acceptable ideograph
🈸	Japanese “application” button	application ideograph
🈴	Japanese “passing grade” button	grade ideograph passing
🈳	Japanese “vacancy” button	ideograph vacancy
㊗️	Japanese “congratulations” button	congratulations ideograph
㊙️	Japanese “secret” button	ideograph secret
🈺	Japanese “open for business” button	business ideograph open
🈵	Japanese “no vacancy” button	ideograph no vacancy
🔴	red circle	geometric
🟠	orange circle
🟡	yellow circle
🟢	green circle
🔵	blue circle	geometric
🟣	purple circle
🟤	brown circle
⚫	black circle	geometric
⚪	white circle	geometric
🟥	red square	card penalty
🟧	orange square
🟨	yellow square	card penalty
🟩	green square
🟦	blue square
🟪	purple square
🟫	brown square
⬛	black large square	geometric
⬜	white large square	geometric
◼️	black medium square	geometric
◻️	white medium square	geometric
◾	black medium-small square	geometric
◽	white medium-small square	geometric
▪️	black small square	geometric
▫️	white small square	geometric
🔶	large orange diamond	geometric
🔷	large blue diamond	geometric
🔸	small orange diamond	geometric
🔹	small blue diamond	geometric
🔺	red triangle pointed up	geometric
🔻	red triangle pointed down	geometric
💠	diamond with a dot	comic geometric
🔘	radio button	geometric
🔳	white square button	geometric outlined
🔲	black square button	geometric`,
  flags: `
🏁	chequered flag	checkered finish flags
🚩	triangular flag	construction golf post
🎌	crossed flags	Japanese celebration cross
🏴	black flag	waving
🏳️	white flag	waving
🏳️‍🌈	rainbow flag	bisexual gay genderqueer
🏳️‍⚧️	transgender flag	blue light pink
🏴‍☠️	pirate flag	Jolly Roger plunder
🇦🇨	flag: Ascension Island	AC flag
🇦🇩	flag: Andorra	AD flag
🇦🇪	flag: United Arab Emirates	AE flag
🇦🇫	flag: Afghanistan	AF flag
🇦🇬	flag: Antigua & Barbuda	AG flag
🇦🇮	flag: Anguilla	AI flag
🇦🇱	flag: Albania	AL flag
🇦🇲	flag: Armenia	AM flag
🇦🇴	flag: Angola	AO flag
🇦🇶	flag: Antarctica	AQ flag
🇦🇷	flag: Argentina	AR flag
🇦🇸	flag: American Samoa	AS flag
🇦🇹	flag: Austria	AT flag
🇦🇺	flag: Australia	AU flag
🇦🇼	flag: Aruba	AW flag
🇦🇽	flag: Åland Islands	AX flag
🇦🇿	flag: Azerbaijan	AZ flag
🇧🇦	flag: Bosnia & Herzegovina	BA flag
🇧🇧	flag: Barbados	BB flag
🇧🇩	flag: Bangladesh	BD flag
🇧🇪	flag: Belgium	BE flag
🇧🇫	flag: Burkina Faso	BF flag
🇧🇬	flag: Bulgaria	BG flag
🇧🇭	flag: Bahrain	BH flag
🇧🇮	flag: Burundi	BI flag
🇧🇯	flag: Benin	BJ flag
🇧🇱	flag: St. Barthélemy	BL flag
🇧🇲	flag: Bermuda	BM flag
🇧🇳	flag: Brunei	BN flag
🇧🇴	flag: Bolivia	BO flag
🇧🇶	flag: Caribbean Netherlands	BQ flag
🇧🇷	flag: Brazil	BR flag
🇧🇸	flag: Bahamas	BS flag
🇧🇹	flag: Bhutan	BT flag
🇧🇻	flag: Bouvet Island	BV flag
🇧🇼	flag: Botswana	BW flag
🇧🇾	flag: Belarus	BY flag
🇧🇿	flag: Belize	BZ flag
🇨🇦	flag: Canada	CA flag
🇨🇨	flag: Cocos (Keeling) Islands	CC flag
🇨🇩	flag: Congo - Kinshasa	CD flag
🇨🇫	flag: Central African Republic	CF flag
🇨🇬	flag: Congo - Brazzaville	CG flag
🇨🇭	flag: Switzerland	CH flag
🇨🇮	flag: Côte d’Ivoire	CI flag
🇨🇰	flag: Cook Islands	CK flag
🇨🇱	flag: Chile	CL flag
🇨🇲	flag: Cameroon	CM flag
🇨🇳	flag: China	CN flag
🇨🇴	flag: Colombia	CO flag
🇨🇵	flag: Clipperton Island	CP flag
🇨🇷	flag: Costa Rica	CR flag
🇨🇺	flag: Cuba	CU flag
🇨🇻	flag: Cape Verde	CV flag
🇨🇼	flag: Curaçao	CW flag
🇨🇽	flag: Christmas Island	CX flag
🇨🇾	flag: Cyprus	CY flag
🇨🇿	flag: Czechia	CZ flag
🇩🇪	flag: Germany	DE flag
🇩🇬	flag: Diego Garcia	DG flag
🇩🇯	flag: Djibouti	DJ flag
🇩🇰	flag: Denmark	DK flag
🇩🇲	flag: Dominica	DM flag
🇩🇴	flag: Dominican Republic	DO flag
🇩🇿	flag: Algeria	DZ flag
🇪🇦	flag: Ceuta & Melilla	EA flag
🇪🇨	flag: Ecuador	EC flag
🇪🇪	flag: Estonia	EE flag
🇪🇬	flag: Egypt	EG flag
🇪🇭	flag: Western Sahara	EH flag
🇪🇷	flag: Eritrea	ER flag
🇪🇸	flag: Spain	ES flag
🇪🇹	flag: Ethiopia	ET flag
🇪🇺	flag: European Union	EU flag
🇫🇮	flag: Finland	FI flag
🇫🇯	flag: Fiji	FJ flag
🇫🇰	flag: Falkland Islands	FK flag
🇫🇲	flag: Micronesia	FM flag
🇫🇴	flag: Faroe Islands	FO flag
🇫🇷	flag: France	FR flag
🇬🇦	flag: Gabon	GA flag
🇬🇧	flag: United Kingdom	GB flag
🇬🇩	flag: Grenada	GD flag
🇬🇪	flag: Georgia	GE flag
🇬🇫	flag: French Guiana	GF flag
🇬🇬	flag: Guernsey	GG flag
🇬🇭	flag: Ghana	GH flag
🇬🇮	flag: Gibraltar	GI flag
🇬🇱	flag: Greenland	GL flag
🇬🇲	flag: Gambia	GM flag
🇬🇳	flag: Guinea	GN flag
🇬🇵	flag: Guadeloupe	GP flag
🇬🇶	flag: Equatorial Guinea	GQ flag
🇬🇷	flag: Greece	GR flag
🇬🇸	flag: South Georgia & South Sandwich Islands	GS flag
🇬🇹	flag: Guatemala	GT flag
🇬🇺	flag: Guam	GU flag
🇬🇼	flag: Guinea-Bissau	GW flag
🇬🇾	flag: Guyana	GY flag
🇭🇰	flag: Hong Kong SAR China	HK flag
🇭🇲	flag: Heard Island & McDonald Islands	HM flag
🇭🇳	flag: Honduras	HN flag
🇭🇷	flag: Croatia	HR flag
🇭🇹	flag: Haiti	HT flag
🇭🇺	flag: Hungary	HU flag
🇮🇨	flag: Canary Islands	IC flag
🇮🇩	flag: Indonesia	ID flag
🇮🇪	flag: Ireland	IE flag
🇮🇱	flag: Israel	IL flag
🇮🇲	flag: Isle of Man	IM flag
🇮🇳	flag: India	IN flag
🇮🇴	flag: British Indian Ocean Territory	IO flag
🇮🇶	flag: Iraq	IQ flag
🇮🇷	flag: Iran	IR flag
🇮🇸	flag: Iceland	IS flag
🇮🇹	flag: Italy	IT flag
🇯🇪	flag: Jersey	JE flag
🇯🇲	flag: Jamaica	JM flag
🇯🇴	flag: Jordan	JO flag
🇯🇵	flag: Japan	JP flag
🇰🇪	flag: Kenya	KE flag
🇰🇬	flag: Kyrgyzstan	KG flag
🇰🇭	flag: Cambodia	KH flag
🇰🇮	flag: Kiribati	KI flag
🇰🇲	flag: Comoros	KM flag
🇰🇳	flag: St. Kitts & Nevis	KN flag
🇰🇵	flag: North Korea	KP flag
🇰🇷	flag: South Korea	KR flag
🇰🇼	flag: Kuwait	KW flag
🇰🇾	flag: Cayman Islands	KY flag
🇰🇿	flag: Kazakhstan	KZ flag
🇱🇦	flag: Laos	LA flag
🇱🇧	flag: Lebanon	LB flag
🇱🇨	flag: St. Lucia	LC flag
🇱🇮	flag: Liechtenstein	LI flag
🇱🇰	flag: Sri Lanka	LK flag
🇱🇷	flag: Liberia	LR flag
🇱🇸	flag: Lesotho	LS flag
🇱🇹	flag: Lithuania	LT flag
🇱🇺	flag: Luxembourg	LU flag
🇱🇻	flag: Latvia	LV flag
🇱🇾	flag: Libya	LY flag
🇲🇦	flag: Morocco	MA flag
🇲🇨	flag: Monaco	MC flag
🇲🇩	flag: Moldova	MD flag
🇲🇪	flag: Montenegro	ME flag
🇲🇫	flag: St. Martin	MF flag
🇲🇬	flag: Madagascar	MG flag
🇲🇭	flag: Marshall Islands	MH flag
🇲🇰	flag: North Macedonia	MK flag
🇲🇱	flag: Mali	ML flag
🇲🇲	flag: Myanmar (Burma)	MM flag
🇲🇳	flag: Mongolia	MN flag
🇲🇴	flag: Macao SAR China	MO flag
🇲🇵	flag: Northern Mariana Islands	MP flag
🇲🇶	flag: Martinique	MQ flag
🇲🇷	flag: Mauritania	MR flag
🇲🇸	flag: Montserrat	MS flag
🇲🇹	flag: Malta	MT flag
🇲🇺	flag: Mauritius	MU flag
🇲🇻	flag: Maldives	MV flag
🇲🇼	flag: Malawi	MW flag
🇲🇽	flag: Mexico	MX flag
🇲🇾	flag: Malaysia	MY flag
🇲🇿	flag: Mozambique	MZ flag
🇳🇦	flag: Namibia	NA flag
🇳🇨	flag: New Caledonia	NC flag
🇳🇪	flag: Niger	NE flag
🇳🇫	flag: Norfolk Island	NF flag
🇳🇬	flag: Nigeria	NG flag
🇳🇮	flag: Nicaragua	NI flag
🇳🇱	flag: Netherlands	NL flag
🇳🇴	flag: Norway	NO flag
🇳🇵	flag: Nepal	NP flag
🇳🇷	flag: Nauru	NR flag
🇳🇺	flag: Niue	NU flag
🇳🇿	flag: New Zealand	NZ flag
🇴🇲	flag: Oman	OM flag
🇵🇦	flag: Panama	PA flag
🇵🇪	flag: Peru	PE flag
🇵🇫	flag: French Polynesia	PF flag
🇵🇬	flag: Papua New Guinea	PG flag
🇵🇭	flag: Philippines	PH flag
🇵🇰	flag: Pakistan	PK flag
🇵🇱	flag: Poland	PL flag
🇵🇲	flag: St. Pierre & Miquelon	PM flag
🇵🇳	flag: Pitcairn Islands	PN flag
🇵🇷	flag: Puerto Rico	PR flag
🇵🇸	flag: Palestinian Territories	PS flag
🇵🇹	flag: Portugal	PT flag
🇵🇼	flag: Palau	PW flag
🇵🇾	flag: Paraguay	PY flag
🇶🇦	flag: Qatar	QA flag
🇷🇪	flag: Réunion	RE flag
🇷🇴	flag: Romania	RO flag
🇷🇸	flag: Serbia	RS flag
🇷🇺	flag: Russia	RU flag
🇷🇼	flag: Rwanda	RW flag
🇸🇦	flag: Saudi Arabia	SA flag
🇸🇧	flag: Solomon Islands	SB flag
🇸🇨	flag: Seychelles	SC flag
🇸🇩	flag: Sudan	SD flag
🇸🇪	flag: Sweden	SE flag
🇸🇬	flag: Singapore	SG flag
🇸🇭	flag: St. Helena, Ascension & Tristan da Cunha	SH flag
🇸🇮	flag: Slovenia	SI flag
🇸🇯	flag: Svalbard & Jan Mayen	SJ flag
🇸🇰	flag: Slovakia	SK flag
🇸🇱	flag: Sierra Leone	SL flag
🇸🇲	flag: San Marino	SM flag
🇸🇳	flag: Senegal	SN flag
🇸🇴	flag: Somalia	SO flag
🇸🇷	flag: Suriname	SR flag
🇸🇸	flag: South Sudan	SS flag
🇸🇹	flag: São Tomé & Príncipe	ST flag
🇸🇻	flag: El Salvador	SV flag
🇸🇽	flag: Sint Maarten	SX flag
🇸🇾	flag: Syria	SY flag
🇸🇿	flag: Eswatini	SZ flag
🇹🇦	flag: Tristan da Cunha	TA flag
🇹🇨	flag: Turks & Caicos Islands	TC flag
🇹🇩	flag: Chad	TD flag
🇹🇫	flag: French Southern and Antarctic Lands	TF flag
🇹🇬	flag: Togo	TG flag
🇹🇭	flag: Thailand	TH flag
🇹🇯	flag: Tajikistan	TJ flag
🇹🇰	flag: Tokelau	TK flag
🇹🇱	flag: Timor-Leste	TL flag
🇹🇲	flag: Turkmenistan	TM flag
🇹🇳	flag: Tunisia	TN flag
🇹🇴	flag: Tonga	TO flag
🇹🇷	flag: Türkiye	TR flag
🇹🇹	flag: Trinidad & Tobago	TT flag
🇹🇻	flag: Tuvalu	TV flag
🇹🇼	flag: Taiwan	TW flag
🇹🇿	flag: Tanzania	TZ flag
🇺🇦	flag: Ukraine	UA flag
🇺🇬	flag: Uganda	UG flag
🇺🇲	flag: U.S. Outlying Islands	UM flag
🇺🇳	flag: United Nations	UN flag
🇺🇸	flag: United States	US flag
🇺🇾	flag: Uruguay	UY flag
🇺🇿	flag: Uzbekistan	UZ flag
🇻🇦	flag: Vatican City	VA flag
🇻🇨	flag: St. Vincent & Grenadines	VC flag
🇻🇪	flag: Venezuela	VE flag
🇻🇬	flag: British Virgin Islands	VG flag
🇻🇮	flag: U.S. Virgin Islands	VI flag
🇻🇳	flag: Vietnam	VN flag
🇻🇺	flag: Vanuatu	VU flag
🇼🇫	flag: Wallis & Futuna	WF flag
🇼🇸	flag: Samoa	WS flag
🇽🇰	flag: Kosovo	XK flag
🇾🇪	flag: Yemen	YE flag
🇾🇹	flag: Mayotte	YT flag
🇿🇦	flag: South Africa	ZA flag
🇿🇲	flag: Zambia	ZM flag
🇿🇼	flag: Zimbabwe	ZW flag
🏴󠁧󠁢󠁥󠁮󠁧󠁿	flag: England	flag gbeng
🏴󠁧󠁢󠁳󠁣󠁴󠁿	flag: Scotland	flag gbsct
🏴󠁧󠁢󠁷󠁬󠁳󠁿	flag: Wales	flag gbwls`,
}

let cache: EmojiGroup[] | null = null

/** The built-in emoji, by group (parsed once, on first use). */
export function emojiGroups(): EmojiGroup[] {
  if (cache) return cache
  cache = (Object.keys(RAW) as EmojiGroupId[]).map((id) => ({
    id,
    emojis: RAW[id]
      .trim()
      .split('\n')
      .map((line) => {
        const [head, name, kw] = line.split('\t')
        const tones = head.endsWith('~')
        return { emoji: tones ? head.slice(0, -1) : head, name, keywords: kw ? kw.split(' ') : [], tones: tones || undefined }
      }),
  }))
  return cache
}

const TONE_MODIFIERS = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'] as const
export type SkinTone = 0 | 1 | 2 | 3 | 4 | 5

/** The emoji in a skin tone (0 = the default yellow): the modifier goes after the first character, replacing a variation selector. */
export function withTone(e: EmojiItem, tone: SkinTone): string {
  if (!tone || !e.tones) return e.emoji
  const [first, ...rest] = Array.from(e.emoji)
  return first + TONE_MODIFIERS[tone] + (rest[0] === '\uFE0F' ? rest.slice(1) : rest).join('')
}
