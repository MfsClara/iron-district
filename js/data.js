// Modalidades e professores fictícios
const ACTIVITIES=[
{id:'strength',pt:'Musculação',en:'Strength area',type:'open',trainer:'rafael',descPt:'Área de equipamentos de força com orientação profissional e opções para diferentes níveis.',descEn:'A strength equipment area with professional guidance and options for different experience levels.'},
{id:'bike',pt:'Bike indoor',en:'Indoor cycling',type:'studio',trainer:'lucas',descPt:'Estúdio de ciclismo com aulas coletivas e adaptação ao ritmo de cada participante.',descEn:'A cycling studio with group classes and options for each participant’s pace.'},
{id:'pilates',pt:'Pilates',en:'Pilates',type:'studio',trainer:'isabela',descPt:'Estúdio com aparelhos e aulas acompanhadas por profissionais.',descEn:'A studio with equipment and professionally supervised classes.'},
{id:'functional',pt:'Funcional',en:'Functional class',type:'studio',trainer:'gabriel',descPt:'Atividades variadas de movimento e coordenação, em turmas supervisionadas.',descEn:'Varied movement and coordination activities in supervised groups.'},
{id:'yoga',pt:'Yoga',en:'Yoga',type:'studio',trainer:'mariana',descPt:'Aulas de atenção ao movimento, respiração e bem-estar, com adaptações.',descEn:'Classes focused on mindful movement, breathing and wellbeing, with adaptations.'},
{id:'dance',pt:'Dança',en:'Dance',type:'studio',trainer:'camila',descPt:'Aulas coletivas de movimento e expressão em um ambiente acolhedor.',descEn:'Group movement and expression classes in a welcoming environment.'},
{id:'mobility',pt:'Mobilidade',en:'Mobility',type:'studio',trainer:'mariana',descPt:'Espaço para movimentação e alongamento orientados, respeitando seu ritmo.',descEn:'A space for guided movement and stretching at your own pace.'}
];
const TRAINERS=[
{id:'rafael',name:'Rafael Martins',activity:'strength',pt:'Orientação na área de musculação.',en:'Guidance in the strength area.'},
{id:'isabela',name:'Isabela Costa',activity:'pilates',pt:'Aulas coletivas e acompanhamento de pilates.',en:'Group classes and pilates guidance.'},
{id:'gabriel',name:'Gabriel Almeida',activity:'functional',pt:'Aulas de movimento e coordenação.',en:'Movement and coordination classes.'},
{id:'mariana',name:'Mariana Ribeiro',activity:'yoga',pt:'Yoga, mobilidade e bem-estar.',en:'Yoga, mobility and wellbeing.'},
{id:'lucas',name:'Lucas Ferreira',activity:'bike',pt:'Aulas de bike indoor.',en:'Indoor cycling classes.'},
{id:'camila',name:'Camila Duarte',activity:'dance',pt:'Aulas de dança e expressão corporal.',en:'Dance and movement classes.'}
];
const UNITS=[
{id:'pinheiros',name:'Pinheiros',size:1800,pt:'Unidade principal com todas as modalidades.',en:'Flagship location with every class type.',activities:ACTIVITIES.map(a=>a.id)},
{id:'moema',name:'Moema',size:1400,pt:'Unidade premium com lounge e estúdio de pilates.',en:'Premium location with a lounge and pilates studio.',activities:ACTIVITIES.map(a=>a.id)},
{id:'vila',name:'Vila Mariana',size:1200,pt:'Unidade de musculação e aulas coletivas.',en:'Strength area and group classes.',activities:ACTIVITIES.filter(a=>a.id!=='pilates').map(a=>a.id)}
];
const BENEFITS=[
 {pt:'Musculação e cardio',en:'Strength and cardio',min:0},
 {pt:'Vestiários e orientação',en:'Changing rooms and guidance',min:0},
 {pt:'Unidade selecionada',en:'Selected location',min:0},
 {pt:'Aulas coletivas',en:'Group classes',min:1},
 {pt:'Todas as unidades',en:'All locations',min:1},
 {pt:'Agendamento de aulas',en:'Class bookings',min:1},
 {pt:'Aulas de pilates',en:'Pilates classes',min:2},
 {pt:'Armário privativo',en:'Private locker',min:2}
];
const PLANS=[
{id:'essential',name:'ESSENTIAL',price:129,level:0,pt:'Acesso à estrutura da unidade escolhida.',en:'Access to your selected location.'},
{id:'district',name:'DISTRICT',price:199,level:1,pt:'Mais modalidades e flexibilidade entre unidades.',en:'More classes and flexibility across locations.'},
{id:'black',name:'BLACK',price:299,level:2,pt:'Experiência completa com pilates e armário privativo.',en:'Complete club experience with pilates and private locker.'}
];
// Grade semanal fictícia
const GRID=[
['07:00',['mobility','bike','yoga','bike','mobility']],
['09:00',['pilates','dance','pilates','dance','pilates']],
['12:00',['functional','yoga','functional','yoga','mobility']],
['17:00',['bike','pilates','dance','pilates','bike']],
['19:00',['dance','functional','yoga','functional','dance']],
['20:00',['yoga','mobility','bike','mobility','yoga']]
];
const GALLERY=[
['hero','spaces','Área de treino','Training area'],
...ACTIVITIES.map(a=>[a.id,'activities',a.pt,a.en]),
['cardio','spaces','Cardio','Cardio'],['studio','spaces','Aulas coletivas','Group studio'],
['lounge','spaces','Recepção e lounge','Reception and lounge'],['lockers','spaces','Vestiários','Changing rooms'],
['cafe','spaces','District Café','District Café'],
...UNITS.map(u=>[u.id,'units',u.name,u.name])
];
