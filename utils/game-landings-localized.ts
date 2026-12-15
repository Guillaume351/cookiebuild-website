import {
  COOKIE_BUILD_BEDROCK_PORT,
  COOKIE_BUILD_SERVER_IP,
  gameLandings,
  type GameLanding,
  type GameLandingFaq,
  type GameLandingStep,
} from "./game-landings";
import { localizedSitePath, type SiteLocaleCode } from "./site-locales";

interface GameTranslationSeed {
  headline?: string;
  searchIntro?: string;
  cardDescription: string;
  heroIntro: string;
  joinIntro: string;
  gameplayEyebrow: string;
  gameplayHeading: string;
  steps: GameLandingStep[];
  highlightHeading: string;
  highlightBody: string;
  faqs: GameLandingFaq[];
}

type LocalizedSeeds = Record<
  Exclude<SiteLocaleCode, "en">,
  Record<string, GameTranslationSeed>
>;

const LOCALIZED_SEEDS: LocalizedSeeds = {
  fr: {
    bedwars: {
      cardDescription:
        "Protège ton lit, récolte des cookies, améliore ton équipe et élimine tous tes rivaux.",
      heroIntro:
        "Joue à BedWars dans le Cookie Colosseum, une arène pâtissière flottante conçue pour les parties communes Java et Bedrock. Protège ton lit, collecte des ressources, améliore ton équipe et détruis les lits adverses.",
      joinIntro:
        "BedWars est en bêta. Les joueurs Java et Bedrock partagent les mêmes parties à quatre équipes, avec des menus adaptés à chaque édition.",
      gameplayEyebrow: "Lits, ponts et cookies",
      gameplayHeading: "Comment fonctionne BedWars sur Cookie Build",
      steps: [
        {
          title: "Protège ton lit",
          description:
            "Rejoins une équipe et défends ton île pour permettre à tes équipiers de réapparaître.",
        },
        {
          title: "Récolte et améliore",
          description:
            "Collecte des cookies, de l’or, des diamants et des émeraudes pour acheter équipement, blocs et améliorations d’équipe.",
        },
        {
          title: "Élimine tes rivaux",
          description:
            "Construis des ponts, brise les lits adverses et élimine les joueurs qui ne peuvent plus réapparaître.",
        },
      ],
      highlightHeading: "Une boutique BedWars pour Java et Bedrock",
      highlightBody:
        "Java utilise une boutique d’inventaire familière tandis que Bedrock dispose de formulaires natifs proposant les mêmes objets, prix et règles. Le Cookie Colosseum comprend quatre bases, des îles à diamants et des émeraudes au centre.",
      faqs: [
        {
          question: "Les joueurs Java et Bedrock peuvent-ils jouer ensemble ?",
          answer:
            "Oui. Les deux éditions partagent la même partie, le même catalogue, les mêmes prix et les mêmes règles.",
        },
        {
          question: "À quoi servent les cookies ?",
          answer:
            "Ils constituent la ressource principale de la base et permettent d’acheter les premiers blocs et équipements. Les achats les plus puissants demandent de l’or, des diamants ou des émeraudes.",
        },
        {
          question: "Comment gagner à BedWars ?",
          answer:
            "Protège ton lit, détruis ceux des autres équipes puis élimine tous les joueurs restants.",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "Développe une île persistante, améliore son générateur, accomplis des quêtes, échange et bâtis avec tes amis.",
      heroIntro:
        "Commence sur une île Cookie Orchard persistante. Agrandis-la au-dessus du vide, améliore le générateur, accomplis des quêtes, collecte la production des ouvriers, échange et invite des amis de confiance depuis Java ou Bedrock.",
      joinIntro:
        "Skyblock est un mode bêta persistant partagé entre Bedrock et Java. Ses menus guidés rendent accessibles l’île, les améliorations, le stockage, les quêtes, la coopération et le marché sur les deux éditions.",
      gameplayEyebrow: "Une île, une progression durable",
      gameplayHeading: "Comment fonctionne Skyblock sur Cookie Build",
      steps: [
        {
          title: "Développe ton île",
          description:
            "Récolte 12 blés mûrs sur ton île pour débloquer le fermier. Dépose tes ressources dans l’entrepôt de l’île.",
        },
        {
          title: "Améliore et automatise",
          description:
            "Récupère 32 objets auprès des ouvriers. Pour passer au générateur II, réunis 500 pièces d’île et 128 blocs de pierre disponibles dans l’entrepôt.",
        },
        {
          title: "Échange et coopère",
          description:
            "Vends les objets compatibles sur le marché, achète des ressources utiles et gère tes partenaires de confiance.",
        },
      ],
      highlightHeading: "Gère Skyblock en jeu et depuis l’application",
      highlightBody:
        "L’app affiche ton île et l’entrepôt. Si la gestion est disponible, tu peux récupérer la production et réclamer tes récompenses. Chaque membre peut réclamer une fois la quête du générateur commun. Les pièces vont à la banque de l’île.",
      faqs: [
        {
          question: "Mon île est-elle conservée entre les sessions ?",
          answer:
            "Oui. L’île, le stockage, les améliorations, quêtes, ouvriers, annonces et membres coopératifs sont enregistrés durablement.",
        },
        {
          question: "Que puis-je gérer depuis l’application ?",
          answer:
            "Une fois ton joueur associé, l’application affiche l’île et uniquement les actions activées par le serveur. La gestion et les écritures du marché possèdent des activations distinctes et peuvent rester en lecture seule.",
        },
        {
          question: "Java et Bedrock peuvent-ils partager une île ?",
          answer:
            "Oui. Les deux éditions utilisent le même monde persistant et le même système coopératif protégé.",
        },
      ],
    },
    "build-battle": {
      headline: "Build Battle sur Minecraft · Seul ou entre amis",
      searchIntro: "Build Battle sur Minecraft Java et Bedrock. Joue 3 min en solo ou vote entre amis.",
      cardDescription:
        "Construis en solo ou note les créations de tes amis. Publie la tienne pour la partager en 3D.",
      heroIntro:
        "En solo, tu as 3 min par défaut. À plusieurs, votez pour les autres créations. Garde au moins 20 blocs au-dessus du sol et active la publication pour retrouver ta création en 3D après une sauvegarde réussie.",
      joinIntro:
        "Les joueurs Windows, Android, iOS et Java partagent les mêmes parties de Build Battle.",
      gameplayEyebrow: "Un thème, des idées sans limite",
      gameplayHeading: "Comment fonctionne Build Battle",
      steps: [
        {
          title: "Vote pour un thème",
          description:
            "Choisis l’un des trois thèmes proposés pendant que la partie se remplit.",
        },
        {
          title: "Choisis ta durée",
          description:
            "Tu as 3 min par défaut en solo et 5 min à plusieurs. Tu peux voter pour 5, 10 ou 15 min.",
        },
        {
          title: "Note les autres créations",
          description:
            "À plusieurs, donne une note de 1 à 5 aux autres créations. En duel, les deux joueurs doivent voter. En solo, il n’y a pas de classement.",
        },
      ],
      highlightHeading: "Galerie publique",
      highlightBody:
        "Garde au moins 20 blocs au-dessus du sol et active la publication. Après une sauvegarde réussie, retrouve ta création en 3D. Au premier choix, ta création reste privée par défaut. Retrouve tes créations avec /bb galerie list. La commande /bb galerie off rend aussi les anciennes privées. La réactivation ne publie que les prochaines.",
      faqs: [
        {
          question: "Est-ce un serveur Build Battle Bedrock ?",
          answer:
            "Oui. Les joueurs Bedrock rejoignent avec l’adresse et le port indiqués ci-dessus et jouent avec les joueurs Java.",
        },
        {
          question: "Combien de temps dure la construction ?",
          answer:
            "Tu as 3 min par défaut en solo et 5 min à plusieurs. Tu peux voter pour 5, 10 ou 15 min.",
        },
        {
          question: "Comment le gagnant est-il choisi ?",
          answer:
            "À plusieurs, donne une note de 1 à 5 aux autres créations. En duel, les deux joueurs doivent voter. En solo, il n’y a pas de classement.",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "Combats au sein de quatre petites équipes, utilise judicieusement ton kit et tes blocs et survis.",
      heroIntro:
        "Joue des combats rapides entre quatre équipes. Choisis un kit, prépare-toi derrière les murs puis aide les Bleus, Rouges, Jaunes ou Verts à rester en vie.",
      joinIntro:
        "Bedrock et Java partagent la même file. Les arènes compactes accueillent jusqu’à quatre équipes de trois joueurs.",
      gameplayEyebrow: "Petites cartes, décisions rapides",
      gameplayHeading: "Comment fonctionne MicroBattles",
      steps: [
        {
          title: "Choisis ton équipe",
          description:
            "Les équipes bleue, rouge, jaune et verte accueillent chacune jusqu’à trois joueurs.",
        },
        {
          title: "Prépare ton kit",
          description:
            "Commence avec le kit choisi et de la laine colorée pendant que les murs séparent les équipes.",
        },
        {
          title: "Survis au combat",
          description:
            "Après 15 secondes, les murs tombent. Élimine les autres équipes et garde un équipier en vie.",
        },
      ],
      highlightHeading: "Quatre équipes et huit arènes classiques",
      highlightBody:
        "Kits, blocs limités, combat rapproché, assistances et travail d’équipe se retrouvent dans des parties courtes qui rapportent pièces et expérience.",
      faqs: [
        {
          question: "Combien de joueurs participent à MicroBattles ?",
          answer:
            "Une partie complète accueille jusqu’à 12 joueurs répartis en quatre équipes de trois.",
        },
        {
          question: "Comment gagner ?",
          answer:
            "Élimine les autres équipes. La dernière équipe ayant encore un joueur en vie l’emporte.",
        },
        {
          question: "Peut-on choisir un kit ?",
          answer:
            "Oui. Choisis ton kit avant la chute des murs ; son nom et sa description sont aussi traduits dans le menu Bedrock.",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "Utilise un puissant recul pour éjecter tes adversaires et protège tes cinq vies.",
      heroIntro:
        "Pitchout est un mini-jeu original de Cookie Build. Éjecte tes adversaires de l’arène avec ta pelle et ton arc, protège tes cinq vies et sois le dernier survivant.",
      joinIntro:
        "Bedrock et Java partagent les arènes, le vote des cartes, le tableau des scores, les récompenses et la progression.",
      gameplayEyebrow: "Cinq vies, un gagnant",
      gameplayHeading: "Comment fonctionne Pitchout",
      steps: [
        {
          title: "Vote pour une arène",
          description:
            "Choisis parmi les cartes disponibles pendant que les joueurs se rassemblent.",
        },
        {
          title: "Maîtrise le recul",
          description:
            "Utilise la pelle au corps à corps ou l’arc pour frapper à distance.",
        },
        {
          title: "Protège tes cinq vies",
          description:
            "Chaque chute coûte une vie. Continue jusqu’à ce qu’il ne reste qu’un joueur.",
        },
      ],
      highlightHeading: "Un jeu original et classique de Cookie Build",
      highlightBody:
        "Trois arènes distinctes possèdent leurs propres forces de recul et positions. La partie suit éliminations, coups et enchaînements et accorde pièces et expérience.",
      faqs: [
        {
          question: "Quel équipement reçoit-on dans Pitchout ?",
          answer:
            "Chaque joueur reçoit une pelle en bois à fort recul, un arc Punch et une flèche infinie.",
        },
        {
          question: "Comment gagner à Pitchout ?",
          answer:
            "Chaque joueur commence avec cinq vies. Éjecte tes adversaires jusqu’à être le dernier.",
        },
        {
          question: "Les noms des cartes sont-ils traduits ?",
          answer:
            "Oui. Bedrock et Java affichent des noms localisés tout en conservant des identifiants internes stables.",
        },
      ],
    },
    skywars: {
      cardDescription:
        "Fouille ton île, construis jusqu’aux coffres centraux plus riches et sois le dernier survivant.",
      heroIntro:
        "Joue au SkyWars solo classique depuis Bedrock ou Java. Commence sur une île flottante, ouvre les coffres, construis vers le centre et survis au-dessus du vide.",
      joinIntro:
        "Bedrock et Java partagent les files, les kits, le butin, les cartes et la progression persistante.",
      gameplayEyebrow: "Butin, ponts, survie",
      gameplayHeading: "Comment fonctionne SkyWars sur Cookie Build",
      steps: [
        {
          title: "Choisis ton kit",
          description:
            "Prépare ton style de jeu avant d’apparaître sur une île flottante séparée.",
        },
        {
          title: "Fouille et construis",
          description:
            "Ouvre les coffres, récupère des blocs et atteins le centre pour obtenir un meilleur butin.",
        },
        {
          title: "Sois le dernier",
          description:
            "Combats, évite le vide et survis à tous tes adversaires.",
        },
      ],
      highlightHeading: "Quatre arènes SkyWars restaurées",
      highlightBody:
        "Quatre cartes classiques disposent de points d’apparition vérifiés et de coffres centraux plus riches. Participation, éliminations et victoires font progresser ton profil.",
      faqs: [
        {
          question: "SkyWars propose-t-il des kits ?",
          answer:
            "Oui. Choisis un kit avant la partie ; ses noms et messages sont traduits sur Bedrock et Java.",
        },
        {
          question: "Combien y a-t-il de cartes ?",
          answer:
            "Cookie Build alterne quatre arènes SkyWars classiques restaurées.",
        },
        {
          question: "SkyWars se joue-t-il en équipe ?",
          answer:
            "Non. Chaque joueur commence sur une île séparée et le dernier survivant gagne.",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "Construis des défenses, touche à l’arc et repousse le territoire de ton équipe dans l’arène.",
      heroIntro:
        "Rejoins l’équipe bleue ou rouge dans Turf Wars. Alterne de courtes phases de construction et de combat, défends ton camp et gagne du terrain à chaque flèche réussie.",
      joinIntro:
        "Turf Wars accueille de 2 à 10 joueurs Bedrock et Java répartis équitablement entre Bleus et Rouges.",
      gameplayEyebrow: "Construis, combats, conquiers",
      gameplayHeading: "Comment fonctionne Turf Wars",
      steps: [
        {
          title: "Construis pendant 25 secondes",
          description:
            "Utilise la laine de ton équipe dans ton territoire pour créer des abris et des positions de tir.",
        },
        {
          title: "Combats pendant 90 secondes",
          description:
            "Touche tes adversaires avec un arc incassable et une flèche qui réapparaît.",
        },
        {
          title: "Atteins 72 points",
          description:
            "Chaque coup déplace deux colonnes. La première équipe à atteindre 72 gagne.",
        },
      ],
      highlightHeading: "Un combat équilibré et multiplateforme",
      highlightBody:
        "Les parties alternent construction et combat pendant 12 minutes maximum. Coups, participation et victoire donnent de la progression, avec 60 secondes pour se reconnecter.",
      faqs: [
        {
          question: "Combien de joueurs Turf Wars accepte-t-il ?",
          answer:
            "De 2 à 10 joueurs, répartis équitablement entre les équipes bleue et rouge.",
        },
        {
          question: "Comment gagner à Turf Wars ?",
          answer:
            "Chaque touche déplace la limite de deux colonnes. La première équipe à atteindre 72 points gagne.",
        },
        {
          question: "Java et Bedrock jouent-ils ensemble ?",
          answer:
            "Oui. Les joueurs partagent la partie, les phases, les équipes et la progression.",
        },
      ],
    },
  },
  de: {
    bedwars: {
      cardDescription:
        "Beschütze dein Bett, sammle Cookies, verbessere dein Team und schalte alle Gegner aus.",
      heroIntro:
        "Spiele BedWars im Cookie Colosseum, einer schwebenden Backstuben-Arena für gemeinsame Java- und Bedrock-Partien. Verteidige dein Bett, sammle Rohstoffe, verbessere dein Team und zerstöre die gegnerischen Betten.",
      joinIntro:
        "BedWars ist eine Beta. Java- und Bedrock-Spieler treten in denselben Vier-Team-Partien mit passenden Menüs für jede Edition an.",
      gameplayEyebrow: "Betten, Brücken und Cookies",
      gameplayHeading: "So funktioniert BedWars auf Cookie Build",
      steps: [
        {
          title: "Beschütze dein Bett",
          description:
            "Tritt einem Team bei und verteidige deine Insel, damit deine Mitspieler wieder erscheinen können.",
        },
        {
          title: "Sammle und verbessere",
          description:
            "Sammle Cookies, Gold, Diamanten und Smaragde für Ausrüstung, Blöcke und Teamverbesserungen.",
        },
        {
          title: "Schalte Gegner aus",
          description:
            "Baue Brücken, zerstöre gegnerische Betten und besiege Spieler, die nicht mehr wieder erscheinen können.",
        },
      ],
      highlightHeading: "Ein BedWars-Shop für Java und Bedrock",
      highlightBody:
        "Java nutzt den gewohnten Inventarshop, Bedrock native Formulare mit denselben Gegenständen, Preisen und Regeln. Das Cookie Colosseum bietet vier Basen, Diamantinseln und Smaragde in der Mitte.",
      faqs: [
        {
          question: "Können Java und Bedrock zusammenspielen?",
          answer:
            "Ja. Beide Editionen teilen dieselbe Partie, denselben Katalog, dieselben Preise und Regeln.",
        },
        {
          question: "Wofür werden Cookies verwendet?",
          answer:
            "Sie sind die Hauptressource der Basis und kaufen erste Blöcke und Ausrüstung. Stärkere Käufe benötigen Gold, Diamanten oder Smaragde.",
        },
        {
          question: "Wie gewinnt man BedWars?",
          answer:
            "Beschütze dein Bett, zerstöre die Betten der anderen Teams und schalte alle übrigen Spieler aus.",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "Entwickle eine dauerhafte Insel, verbessere ihren Generator, erledige Aufgaben, handle und baue mit Freunden.",
      heroIntro:
        "Starte auf einer dauerhaften Cookie-Orchard-Insel. Erweitere sie über der Leere, verbessere den Generator, erledige Aufgaben, sammle Arbeitererträge, handle und lade vertrauenswürdige Freunde von Java oder Bedrock ein.",
      joinIntro:
        "Skyblock ist ein dauerhafter Beta-Modus für Bedrock und Java. Geführte Menüs machen Insel, Verbesserungen, Lager, Aufgaben, Kooperation und Markt auf beiden Editionen bedienbar.",
      gameplayEyebrow: "Eine Insel, dauerhafter Fortschritt",
      gameplayHeading: "So funktioniert Skyblock auf Cookie Build",
      steps: [
        {
          title: "Entwickle deine Insel",
          description:
            "Ernte auf deiner Insel 12 reife Weizenpflanzen, um den Bauern freizuschalten. Lege deine Rohstoffe ins Insellager.",
        },
        {
          title: "Verbessere und automatisiere",
          description:
            "Hole 32 Gegenstände bei den Arbeitern ab. Für Generatorstufe II braucht ihr 500 Inselmünzen und 128 verfügbare Bruchsteinblöcke im Lager.",
        },
        {
          title: "Handle und arbeite zusammen",
          description:
            "Verkaufe unterstützte Gegenstände, kaufe nützliche Rohstoffe und verwalte vertrauenswürdige Inselmitglieder.",
        },
      ],
      highlightHeading: "Verwalte Skyblock im Spiel und in der App",
      highlightBody:
        "Die App zeigt Insel und Lager. Bei aktiver Verwaltung kannst du Gegenstände und Belohnungen abholen. Jedes Mitglied kann die Generatorbelohnung einmal einlösen. Die Münzen gehen an die Inselbank.",
      faqs: [
        {
          question: "Bleibt meine Insel zwischen Sitzungen erhalten?",
          answer:
            "Ja. Insel, Lager, Verbesserungen, Aufgaben, Arbeiter, Angebote und Mitglieder werden dauerhaft gespeichert.",
        },
        {
          question: "Was kann ich in der App verwalten?",
          answer:
            "Nach der Verknüpfung zeigt die App deine Insel und nur serverseitig aktivierte Aktionen. Verwaltung und Markt-Schreibzugriffe werden getrennt freigeschaltet und können im Lesemodus bleiben.",
        },
        {
          question: "Können Java und Bedrock eine Insel teilen?",
          answer:
            "Ja. Beide Editionen verwenden dieselbe dauerhafte Welt und das geschützte Kooperationssystem.",
        },
      ],
    },
    "build-battle": {
      headline: "Minecraft Build Battle · Allein oder mit Freunden",
      searchIntro: "Minecraft Build Battle auf Java und Bedrock. Baue 3 Min. allein oder spiele mit Freunden.",
      cardDescription:
        "Baue allein oder bewerte mit Freunden. Veröffentliche dein Bauwerk und teile es in 3D.",
      heroIntro:
        "Allein hast du standardmäßig 3 Minuten. In der Gruppe bewertet ihr eure Bauwerke gegenseitig. Lass mindestens 20 Blöcke über dem Boden stehen und aktiviere die Veröffentlichung. Nach dem Speichern kannst du dein Werk in 3D ansehen.",
      joinIntro:
        "Spieler unter Windows, Android, iOS und Java teilen dieselben Build-Battle-Partien.",
      gameplayEyebrow: "Ein Thema, grenzenlose Ideen",
      gameplayHeading: "So funktioniert Build Battle",
      steps: [
        {
          title: "Stimme über ein Thema ab",
          description:
            "Wähle eines von drei vorgeschlagenen Themen, während sich die Partie füllt.",
        },
        {
          title: "Wähle die Bauzeit",
          description:
            "Standardmäßig hast du allein 3 Minuten und in der Gruppe 5 Minuten. Zur Wahl stehen 5, 10 oder 15 Minuten.",
        },
        {
          title: "Bewerte die anderen Bauwerke",
          description:
            "Bewerte im Mehrspielermodus die anderen Bauwerke mit 1 bis 5 Punkten. Im Duell müssen beide abstimmen. Allein gibt es keine Rangliste.",
        },
      ],
      highlightHeading: "Öffentliche Galerie",
      highlightBody:
        "Lass mindestens 20 Blöcke über dem Boden stehen und aktiviere die Veröffentlichung. Nach dem Speichern kannst du dein Bauwerk in 3D ansehen. Beim ersten Mal ist die private Option voreingestellt. /bb galerie list zeigt deine Bauwerke. /bb galerie off macht auch frühere Bauwerke privat. Nach der Reaktivierung werden nur neue veröffentlicht.",
      faqs: [
        {
          question: "Ist dies ein Bedrock-Build-Battle-Server?",
          answer:
            "Ja. Bedrock-Spieler treten mit der oben gezeigten Adresse und dem Port bei und spielen gemeinsam mit Java.",
        },
        {
          question: "Wie lange dauert die Bauphase?",
          answer: "Standardmäßig hast du allein 3 Minuten und in der Gruppe 5 Minuten. Zur Wahl stehen 5, 10 oder 15 Minuten.",
        },
        {
          question: "Wie wird der Gewinner bestimmt?",
          answer:
            "Bewerte im Mehrspielermodus die anderen Bauwerke mit 1 bis 5 Punkten. Im Duell müssen beide abstimmen. Allein gibt es keine Rangliste.",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "Kämpfe in vier kleinen Teams, nutze Kit und Blöcke klug und bleib als letztes Team übrig.",
      heroIntro:
        "Spiele schnelle Kämpfe zwischen vier Teams. Wähle ein Kit, bereite dich hinter den Wänden vor und hilf Blau, Rot, Gelb oder Grün beim Überleben.",
      joinIntro:
        "Bedrock und Java teilen dieselbe Warteschlange. In kompakten Arenen kämpfen bis zu vier Teams mit je drei Spielern.",
      gameplayEyebrow: "Kleine Karten, schnelle Entscheidungen",
      gameplayHeading: "So funktioniert MicroBattles",
      steps: [
        {
          title: "Wähle dein Team",
          description:
            "Blau, Rot, Gelb und Grün nehmen jeweils bis zu drei Spieler auf.",
        },
        {
          title: "Bereite dein Kit vor",
          description:
            "Starte mit deinem gewählten Kit und farbiger Wolle, während die Wände die Teams trennen.",
        },
        {
          title: "Überlebe den Kampf",
          description:
            "Nach 15 Sekunden fallen die Wände. Schalte die anderen Teams aus und halte einen Mitspieler am Leben.",
        },
      ],
      highlightHeading: "Vier Teams und acht klassische Arenen",
      highlightBody:
        "Kits, begrenzte Blöcke, Nahkampf, Unterstützungen und Teamarbeit treffen in kurzen Partien mit Münzen und Erfahrung zusammen.",
      faqs: [
        {
          question: "Wie viele Spieler hat MicroBattles?",
          answer:
            "Eine volle Partie hat bis zu 12 Spieler in vier Teams mit je drei Personen.",
        },
        {
          question: "Wie gewinnt man?",
          answer:
            "Schalte die anderen Teams aus. Das letzte Team mit einem lebenden Spieler gewinnt.",
        },
        {
          question: "Gibt es eine Kit-Auswahl?",
          answer:
            "Ja. Wähle dein Kit, bevor die Wände fallen; Name und Beschreibung sind auch im Bedrock-Menü übersetzt.",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "Stoße Gegner mit starkem Rückstoß aus der Arena und beschütze deine fünf Leben.",
      heroIntro:
        "Pitchout ist ein eigenes Minispiel von Cookie Build. Schleudere Gegner mit Schaufel und Bogen aus der Arena, bewahre deine fünf Leben und bleib als Letzter übrig.",
      joinIntro:
        "Bedrock und Java teilen Arenen, Kartenwahl, Bestenliste, Belohnungen und Fortschritt.",
      gameplayEyebrow: "Fünf Leben, ein Sieger",
      gameplayHeading: "So funktioniert Pitchout",
      steps: [
        {
          title: "Stimme für eine Arena ab",
          description:
            "Wähle aus den verfügbaren Karten, während sich die Spieler versammeln.",
        },
        {
          title: "Beherrsche den Rückstoß",
          description:
            "Nutze die Schaufel im Nahkampf oder den Bogen für Treffer aus der Ferne.",
        },
        {
          title: "Beschütze fünf Leben",
          description:
            "Jeder Sturz kostet ein Leben. Kämpfe weiter, bis nur noch ein Spieler übrig ist.",
        },
      ],
      highlightHeading: "Ein klassisches Cookie-Build-Original",
      highlightBody:
        "Drei unterschiedliche Arenen besitzen eigene Rückstoßstärken und Startpositionen. Die Partie erfasst Eliminierungen, Treffer und Kombinationen und vergibt Münzen und Erfahrung.",
      faqs: [
        {
          question: "Welche Ausrüstung bekomme ich in Pitchout?",
          answer:
            "Alle erhalten eine Holzschaufel mit starkem Rückstoß, einen Punch-Bogen und einen unendlichen Pfeil.",
        },
        {
          question: "Wie gewinnt man Pitchout?",
          answer:
            "Jeder startet mit fünf Leben. Stoße deine Gegner hinaus, bis du als Letzter übrig bist.",
        },
        {
          question: "Sind die Kartennamen übersetzt?",
          answer:
            "Ja. Bedrock und Java zeigen lokalisierte Namen und behalten stabile interne Kennungen.",
        },
      ],
    },
    skywars: {
      cardDescription:
        "Plündere deine Insel, baue zu den stärkeren Kisten in der Mitte und überlebe alle Gegner.",
      heroIntro:
        "Spiele klassisches Solo-SkyWars mit Bedrock oder Java. Starte auf einer schwebenden Insel, öffne Kisten, baue zur Mitte und überlebe über der Leere.",
      joinIntro:
        "Bedrock und Java teilen Warteschlangen, Kits, Beute, Karten und dauerhaften Fortschritt.",
      gameplayEyebrow: "Beute, Brücken, Überleben",
      gameplayHeading: "So funktioniert SkyWars auf Cookie Build",
      steps: [
        {
          title: "Wähle ein Kit",
          description:
            "Bereite deinen Spielstil vor und starte auf einer eigenen schwebenden Insel.",
        },
        {
          title: "Plündere und baue",
          description:
            "Öffne Kisten, sammle Blöcke und erreiche die Mitte für bessere Beute.",
        },
        {
          title: "Bleib als Letzter übrig",
          description: "Kämpfe, meide die Leere und überlebe alle Gegner.",
        },
      ],
      highlightHeading: "Vier restaurierte SkyWars-Arenen",
      highlightBody:
        "Vier klassische Inselkarten haben geprüfte Startpunkte und bessere Kisten in der Mitte. Teilnahme, Eliminierungen und Siege bringen Fortschritt.",
      faqs: [
        {
          question: "Gibt es Kits in SkyWars?",
          answer:
            "Ja. Wähle vor der Partie ein Kit; Namen und Nachrichten sind auf Bedrock und Java übersetzt.",
        },
        {
          question: "Wie viele Karten gibt es?",
          answer:
            "Cookie Build wechselt zwischen vier restaurierten klassischen SkyWars-Arenen.",
        },
        {
          question: "Ist SkyWars ein Teammodus?",
          answer:
            "Nein. Jeder startet auf einer eigenen Insel und der letzte Überlebende gewinnt.",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "Baue Verteidigungen, triff mit dem Bogen und verschiebe das Gebiet deines Teams durch die Arena.",
      heroIntro:
        "Tritt in Turf Wars Blau oder Rot bei. Wechsle zwischen kurzen Bau- und Kampfphasen, verteidige deine Seite und erobere mit jedem Pfeiltreffer Gebiet.",
      joinIntro:
        "Turf Wars nimmt 2 bis 10 Bedrock- und Java-Spieler in ausgeglichenen blauen und roten Teams auf.",
      gameplayEyebrow: "Bauen, kämpfen, erobern",
      gameplayHeading: "So funktioniert Turf Wars",
      steps: [
        {
          title: "Baue 25 Sekunden",
          description:
            "Nutze Teamwolle in deinem Gebiet, um Deckungen und Schusspositionen zu errichten.",
        },
        {
          title: "Kämpfe 90 Sekunden",
          description:
            "Triff Gegner mit einem unzerstörbaren Bogen und einem wiederkehrenden Pfeil.",
        },
        {
          title: "Erreiche 72 Punkte",
          description:
            "Jeder Treffer verschiebt zwei Spalten. Das erste Team mit 72 Punkten gewinnt.",
        },
      ],
      highlightHeading: "Ausgeglichener plattformübergreifender Kampf",
      highlightBody:
        "Die Partien wechseln bis zu 12 Minuten zwischen Bau und Kampf. Treffer, Teilnahme und Siege bringen Fortschritt; zum Wiederverbinden bleiben 60 Sekunden.",
      faqs: [
        {
          question: "Wie viele Spieler unterstützt Turf Wars?",
          answer: "2 bis 10 Spieler, gleichmäßig auf Blau und Rot verteilt.",
        },
        {
          question: "Wie gewinnt man Turf Wars?",
          answer:
            "Jeder Treffer verschiebt die Grenze um zwei Spalten. Das erste Team mit 72 Punkten gewinnt.",
        },
        {
          question: "Spielen Java und Bedrock zusammen?",
          answer: "Ja. Sie teilen Partie, Phasen, Teams und Fortschritt.",
        },
      ],
    },
  },
  it: {
    bedwars: {
      cardDescription:
        "Proteggi il letto, raccogli cookie, potenzia la squadra ed elimina tutti gli avversari.",
      heroIntro:
        "Gioca a BedWars nel Cookie Colosseum, un’arena sospesa a tema pasticceria per partite condivise Java e Bedrock. Difendi il letto, raccogli risorse, potenzia la squadra e distruggi i letti avversari.",
      joinIntro:
        "BedWars è in beta. I giocatori Java e Bedrock condividono le stesse partite a quattro squadre, con menu adatti a ogni edizione.",
      gameplayEyebrow: "Letti, ponti e cookie",
      gameplayHeading: "Come funziona BedWars su Cookie Build",
      steps: [
        {
          title: "Proteggi il letto",
          description:
            "Entra in una squadra e difendi la tua isola per permettere ai compagni di rinascere.",
        },
        {
          title: "Raccogli e potenzia",
          description:
            "Raccogli cookie, oro, diamanti e smeraldi per equipaggiamento, blocchi e potenziamenti di squadra.",
        },
        {
          title: "Elimina gli avversari",
          description:
            "Costruisci ponti, distruggi i letti nemici ed elimina chi non può più rinascere.",
        },
      ],
      highlightHeading: "Un negozio BedWars per Java e Bedrock",
      highlightBody:
        "Java usa il consueto negozio nell’inventario, Bedrock moduli nativi con gli stessi oggetti, prezzi e regole. Il Cookie Colosseum offre quattro basi, isole dei diamanti e smeraldi al centro.",
      faqs: [
        {
          question: "Java e Bedrock possono giocare insieme?",
          answer:
            "Sì. Le due edizioni condividono partita, catalogo, prezzi e regole.",
        },
        {
          question: "A cosa servono i cookie?",
          answer:
            "Sono la risorsa principale della base e acquistano i primi blocchi ed equipaggiamenti. Gli acquisti più forti richiedono oro, diamanti o smeraldi.",
        },
        {
          question: "Come si vince a BedWars?",
          answer:
            "Proteggi il tuo letto, distruggi quelli delle altre squadre ed elimina tutti i giocatori rimasti.",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "Sviluppa un’isola persistente, potenzia il generatore, completa missioni, commercia e costruisci con gli amici.",
      heroIntro:
        "Inizia su un’isola Cookie Orchard persistente. Espandila sopra il vuoto, potenzia il generatore, completa missioni, raccogli la produzione dei lavoratori, commercia e invita amici fidati da Java o Bedrock.",
      joinIntro:
        "Skyblock è una modalità beta persistente condivisa tra Bedrock e Java. I menu guidati rendono accessibili isola, potenziamenti, deposito, missioni, cooperazione e mercato su entrambe le edizioni.",
      gameplayEyebrow: "Un’isola, progressi duraturi",
      gameplayHeading: "Come funziona Skyblock su Cookie Build",
      steps: [
        {
          title: "Sviluppa la tua isola",
          description:
            "Raccogli 12 piante di grano maturo per sbloccare il contadino. Deposita le risorse nel magazzino dell’isola.",
        },
        {
          title: "Potenzia e automatizza",
          description:
            "Ritira 32 oggetti dagli operai. Il generatore di livello II costa 500 monete dell’isola e 128 blocchi di pietrisco disponibili nel magazzino.",
        },
        {
          title: "Commercia e collabora",
          description:
            "Vendi gli oggetti supportati, acquista risorse utili e gestisci i membri fidati dell’isola.",
        },
      ],
      highlightHeading: "Gestisci Skyblock nel gioco e dall’app",
      highlightBody:
        "L’app mostra isola e magazzino. Con la gestione attiva puoi ritirare oggetti e ricompense. Ogni membro può riscuotere la missione del generatore una volta. Le monete vanno nella banca dell’isola.",
      faqs: [
        {
          question: "L’isola resta tra una sessione e l’altra?",
          answer:
            "Sì. Isola, deposito, potenziamenti, missioni, lavoratori, offerte e membri vengono salvati in modo permanente.",
        },
        {
          question: "Cosa posso gestire dall’app?",
          answer:
            "Dopo il collegamento, l’app mostra l’isola e solo le azioni abilitate dal server. Gestione e scritture del mercato hanno attivazioni separate e possono restare in sola lettura.",
        },
        {
          question: "Java e Bedrock possono condividere un’isola?",
          answer:
            "Sì. Entrambe le edizioni usano lo stesso mondo persistente e il sistema cooperativo protetto.",
        },
      ],
    },
    "build-battle": {
      headline: "Build Battle su Minecraft · Da solo o con amici",
      searchIntro: "Build Battle su Minecraft Java e Bedrock. Gioca 3 min da solo o vota con gli amici.",
      cardDescription:
        "Costruisci da solo o vota insieme agli amici. Pubblica la tua creazione e condividila in 3D.",
      heroIntro:
        "Da solo hai 3 minuti di base. In gruppo votate le altre costruzioni. Lascia almeno 20 blocchi sopra il pavimento e attiva la pubblicazione per vedere l’opera in 3D dopo il salvataggio.",
      joinIntro:
        "I giocatori Windows, Android, iOS e Java condividono le stesse partite Build Battle.",
      gameplayEyebrow: "Un tema, idee infinite",
      gameplayHeading: "Come funziona Build Battle",
      steps: [
        {
          title: "Vota un tema",
          description:
            "Scegli uno dei tre temi proposti mentre la partita si riempie.",
        },
        {
          title: "Scegli il tempo di costruzione",
          description:
            "Di base hai 3 minuti da solo e 5 minuti in gruppo. Puoi votare per 5, 10 o 15 minuti.",
        },
        {
          title: "Vota le altre costruzioni",
          description:
            "In gruppo dai un voto da 1 a 5 alle altre opere. In un duello devono votare entrambi i giocatori. Da solo non c’è classifica.",
        },
      ],
      highlightHeading: "Galleria pubblica",
      highlightBody:
        "Lascia almeno 20 blocchi sopra il pavimento e attiva la pubblicazione. Dopo il salvataggio vedrai la tua costruzione in 3D. Alla prima scelta, la tua opera è privata per impostazione predefinita. Usa /bb galerie list per trovare le tue creazioni. /bb galerie off rende private anche le precedenti. Riattivando, pubblicherai solo le prossime.",
      faqs: [
        {
          question: "È un server Build Battle per Bedrock?",
          answer:
            "Sì. I giocatori Bedrock entrano con indirizzo e porta indicati sopra e giocano insieme a Java.",
        },
        {
          question: "Quanto dura la fase di costruzione?",
          answer:
            "Di base hai 3 minuti da solo e 5 minuti in gruppo. Puoi votare per 5, 10 o 15 minuti.",
        },
        {
          question: "Come viene scelto il vincitore?",
          answer:
            "In gruppo dai un voto da 1 a 5 alle altre opere. In un duello devono votare entrambi i giocatori. Da solo non c’è classifica.",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "Combatti in quattro piccole squadre, usa bene kit e blocchi e resta l’ultima squadra in vita.",
      heroIntro:
        "Gioca battaglie rapide tra quattro squadre. Scegli un kit, preparati dietro i muri e aiuta Blu, Rossi, Gialli o Verdi a sopravvivere.",
      joinIntro:
        "Bedrock e Java condividono la stessa coda. Le arene compatte ospitano fino a quattro squadre di tre giocatori.",
      gameplayEyebrow: "Mappe piccole, decisioni rapide",
      gameplayHeading: "Come funziona MicroBattles",
      steps: [
        {
          title: "Scegli la squadra",
          description:
            "Blu, Rossi, Gialli e Verdi accolgono fino a tre giocatori ciascuno.",
        },
        {
          title: "Prepara il kit",
          description:
            "Inizia con il kit scelto e lana colorata mentre i muri separano le squadre.",
        },
        {
          title: "Sopravvivi alla battaglia",
          description:
            "Dopo 15 secondi i muri cadono. Elimina le altre squadre e mantieni in vita un compagno.",
        },
      ],
      highlightHeading: "Quattro squadre e otto arene classiche",
      highlightBody:
        "Kit, blocchi limitati, combattimento ravvicinato, assistenze e gioco di squadra si incontrano in partite brevi con monete ed esperienza.",
      faqs: [
        {
          question: "Quanti giocatori partecipano a MicroBattles?",
          answer:
            "Una partita completa ospita fino a 12 giocatori in quattro squadre da tre.",
        },
        {
          question: "Come si vince?",
          answer:
            "Elimina le altre squadre. Vince l’ultima squadra con almeno un giocatore vivo.",
        },
        {
          question: "Si può scegliere un kit?",
          answer:
            "Sì. Scegli il kit prima che cadano i muri; nome e descrizione sono tradotti anche nel menu Bedrock.",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "Usa un forte rinculo per buttare fuori gli avversari e proteggi le tue cinque vite.",
      heroIntro:
        "Pitchout è un minigioco originale di Cookie Build. Spingi gli avversari fuori dall’arena con pala e arco, proteggi le cinque vite e resta l’ultimo giocatore.",
      joinIntro:
        "Bedrock e Java condividono arene, voto delle mappe, classifica, ricompense e progressi.",
      gameplayEyebrow: "Cinque vite, un vincitore",
      gameplayHeading: "Come funziona Pitchout",
      steps: [
        {
          title: "Vota un’arena",
          description:
            "Scegli tra le mappe disponibili mentre i giocatori si riuniscono.",
        },
        {
          title: "Padroneggia il rinculo",
          description: "Usa la pala da vicino o l’arco per colpire a distanza.",
        },
        {
          title: "Proteggi cinque vite",
          description:
            "Ogni caduta costa una vita. Continua finché non resta un solo giocatore.",
        },
      ],
      highlightHeading: "Un classico originale di Cookie Build",
      highlightBody:
        "Tre arene diverse hanno forze di rinculo e punti iniziali propri. La partita registra eliminazioni, colpi e combo e assegna monete ed esperienza.",
      faqs: [
        {
          question: "Quale equipaggiamento ricevo in Pitchout?",
          answer:
            "Tutti ricevono una pala di legno con forte rinculo, un arco Punch e una freccia infinita.",
        },
        {
          question: "Come si vince a Pitchout?",
          answer:
            "Ogni giocatore inizia con cinque vite. Butta fuori gli avversari finché resti l’ultimo.",
        },
        {
          question: "I nomi delle mappe sono tradotti?",
          answer:
            "Sì. Bedrock e Java mostrano nomi localizzati mantenendo stabili gli identificatori interni.",
        },
      ],
    },
    skywars: {
      cardDescription:
        "Saccheggia la tua isola, raggiungi i bauli centrali più ricchi e sopravvivi a tutti gli avversari.",
      heroIntro:
        "Gioca al classico SkyWars in solitaria da Bedrock o Java. Inizia su un’isola sospesa, apri bauli, costruisci verso il centro e sopravvivi sopra il vuoto.",
      joinIntro:
        "Bedrock e Java condividono code, kit, bottino, mappe e progressi permanenti.",
      gameplayEyebrow: "Bottino, ponti, sopravvivenza",
      gameplayHeading: "Come funziona SkyWars su Cookie Build",
      steps: [
        {
          title: "Scegli un kit",
          description:
            "Prepara il tuo stile prima di apparire su un’isola sospesa separata.",
        },
        {
          title: "Saccheggia e costruisci",
          description:
            "Apri bauli, raccogli blocchi e raggiungi il centro per un bottino migliore.",
        },
        {
          title: "Resta l’ultimo",
          description:
            "Combatti, evita il vuoto e sopravvivi a tutti gli avversari.",
        },
      ],
      highlightHeading: "Quattro arene SkyWars restaurate",
      highlightBody:
        "Quattro mappe classiche hanno punti iniziali verificati e bauli centrali migliori. Partecipazione, eliminazioni e vittorie fanno avanzare i progressi.",
      faqs: [
        {
          question: "SkyWars offre dei kit?",
          answer:
            "Sì. Scegli un kit prima della partita; nomi e messaggi sono tradotti su Bedrock e Java.",
        },
        {
          question: "Quante mappe ci sono?",
          answer:
            "Cookie Build alterna quattro arene SkyWars classiche restaurate.",
        },
        {
          question: "SkyWars è a squadre?",
          answer:
            "No. Ogni persona inizia su un’isola separata e vince l’ultimo sopravvissuto.",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "Costruisci difese, colpisci con l’arco e sposta il territorio della tua squadra nell’arena.",
      heroIntro:
        "Entra nei Blu o nei Rossi in Turf Wars. Alterna brevi fasi di costruzione e combattimento, difendi il tuo lato e conquista territorio con ogni freccia a segno.",
      joinIntro:
        "Turf Wars accoglie da 2 a 10 giocatori Bedrock e Java in squadre Blu e Rosse equilibrate.",
      gameplayEyebrow: "Costruisci, combatti, conquista",
      gameplayHeading: "Come funziona Turf Wars",
      steps: [
        {
          title: "Costruisci per 25 secondi",
          description:
            "Usa la lana della squadra nel tuo territorio per creare ripari e posizioni di tiro.",
        },
        {
          title: "Combatti per 90 secondi",
          description:
            "Colpisci gli avversari con un arco indistruttibile e una freccia che ricompare.",
        },
        {
          title: "Raggiungi 72 punti",
          description:
            "Ogni colpo sposta due colonne. Vince la prima squadra che arriva a 72.",
        },
      ],
      highlightHeading: "Combattimento equilibrato e multipiattaforma",
      highlightBody:
        "Le partite alternano costruzione e combattimento per un massimo di 12 minuti. Colpi, partecipazione e vittorie danno progressi, con 60 secondi per riconnettersi.",
      faqs: [
        {
          question: "Quanti giocatori supporta Turf Wars?",
          answer: "Da 2 a 10, divisi equamente tra Blu e Rossi.",
        },
        {
          question: "Come si vince a Turf Wars?",
          answer:
            "Ogni colpo sposta il confine di due colonne. Vince la prima squadra a 72 punti.",
        },
        {
          question: "Java e Bedrock giocano insieme?",
          answer: "Sì. Condividono partita, fasi, squadre e progressi.",
        },
      ],
    },
  },
  bg: {
    bedwars: {
      cardDescription:
        "Пази леглото си, събирай сладкарски бисквитки, подобрявай отбора и победи всички съперници.",
      heroIntro:
        "Играй BedWars в Cookie Colosseum — летяща арена със сладкарска тема за общи Java и Bedrock мачове. Пази леглото, събирай ресурси, подобрявай отбора и унищожи леглата на противниците.",
      joinIntro:
        "BedWars е бета режим. Java и Bedrock играчите участват в едни и същи четириотборни мачове с меню, пригодено за всяка версия.",
      gameplayEyebrow: "Легла, мостове и бисквитки",
      gameplayHeading: "Как се играе BedWars в Cookie Build",
      steps: [
        {
          title: "Пази леглото",
          description:
            "Присъедини се към отбор и защити острова си, за да могат съотборниците ти да се възраждат.",
        },
        {
          title: "Събирай и подобрявай",
          description:
            "Събирай бисквитки, злато, диаманти и изумруди за екипировка, блокове и отборни подобрения.",
        },
        {
          title: "Унищожи противниците",
          description:
            "Строй мостове, счупи чуждите легла и елиминирай играчите, които вече не могат да се възродят.",
        },
      ],
      highlightHeading: "BedWars магазин за Java и Bedrock",
      highlightBody:
        "Java използва познат инвентарен магазин, а Bedrock — естествени форми със същите предмети, цени и правила. Cookie Colosseum има четири бази, диамантени острови и изумруди в центъра.",
      faqs: [
        {
          question: "Могат ли Java и Bedrock играчи да играят заедно?",
          answer:
            "Да. И двете версии споделят един мач, каталог, цени и правила.",
        },
        {
          question: "За какво служат бисквитките?",
          answer:
            "Те са основният ресурс на базата и купуват начални блокове и екипировка. По-силните покупки използват злато, диаманти и изумруди.",
        },
        {
          question: "Как се печели BedWars?",
          answer:
            "Пази своето легло, унищожи леглата на другите отбори и елиминирай всички останали играчи.",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "Развивай постоянен остров, подобрявай генератора, изпълнявай задачи, търгувай и строй с приятели.",
      heroIntro:
        "Започни постоянен остров Cookie Orchard. Разширявай се над бездната, подобрявай генератора, изпълнявай задачи, събирай продукцията на работниците, търгувай и кани доверени приятели от Java или Bedrock.",
      joinIntro:
        "Skyblock е постоянен бета режим за Bedrock и Java. Водените менюта поддържат острова, подобренията, склада, задачите, co-op и пазара и в двете версии.",
      gameplayEyebrow: "Един остров, постоянен напредък",
      gameplayHeading: "Как работи Skyblock в Cookie Build",
      steps: [
        {
          title: "Развивай острова",
          description:
            "Събери 12 узрели стръка пшеница, за да отключиш фермера. Остави ресурсите в склада на острова.",
        },
        {
          title: "Подобрявай и автоматизирай",
          description:
            "Прибери 32 предмета от работниците. За генератор II са нужни 500 островни монети и 128 налични блока калдъръм в склада.",
        },
        {
          title: "Търгувай и работи заедно",
          description:
            "Продавай поддържани предмети, купувай ресурси и управлявай доверени co-op членове.",
        },
      ],
      highlightHeading: "Управлявай Skyblock в играта и мобилното приложение",
      highlightBody:
        "Приложението показва острова и склада. С активно управление можеш да събираш предмети и награди. Всеки член получава наградата за генератора еднократно. Монетите отиват в банката на острова.",
      faqs: [
        {
          question: "Запазва ли се островът между сесиите?",
          answer:
            "Да. Островът, складът, подобренията, задачите, работниците, обявите и co-op членовете се пазят постоянно.",
        },
        {
          question: "Какво може да управлява приложението?",
          answer:
            "След свързване приложението показва острова и само действията, активирани от сървъра. Управлението и записите в пазара се включват отделно и могат да останат само за четене.",
        },
        {
          question: "Могат ли Java и Bedrock да споделят остров?",
          answer:
            "Да. И двете версии използват един постоянен свят и защитената co-op система.",
        },
      ],
    },
    "build-battle": {
      headline: "Minecraft Build Battle · Сам или с приятели",
      searchIntro: "Build Battle в Minecraft Java и Bedrock. Играй 3 минути сам или гласувай с приятели.",
      cardDescription:
        "Строй сам или гласувай с приятели. Публикувай творбата си и я сподели в 3D.",
      heroIntro:
        "Сам имаш 3 минути по подразбиране. В група оценявате другите творби. Остави поне 20 блока над пода и разреши публикуването, за да видиш творбата в 3D след успешно запазване.",
      joinIntro:
        "Играчите от Windows, Android, iOS и Java споделят едни и същи Build Battle мачове.",
      gameplayEyebrow: "Една тема, безкрайни идеи",
      gameplayHeading: "Как работи Build Battle",
      steps: [
        {
          title: "Гласувай за тема",
          description:
            "Избери една от три предложени теми, докато мачът се запълва.",
        },
        {
          title: "Избери време за строеж",
          description:
            "По подразбиране имаш 3 минути сам и 5 минути в група. Може да гласуваш за 5, 10 или 15 минути.",
        },
        {
          title: "Оцени другите творби",
          description:
            "В група оценяваш другите творби от 1 до 5. При дуел и двамата трябва да гласуват. Когато играеш сам, няма класиране.",
        },
      ],
      highlightHeading: "Публична галерия",
      highlightBody:
        "Остави поне 20 блока над пода и включи публикуването. След успешно запазване ще видиш постройката си в 3D. При първия избор творбата е лична по подразбиране. /bb galerie list показва твоите постройки. /bb galerie off скрива и старите. При повторно включване се публикуват само новите.",
      faqs: [
        {
          question: "Това Bedrock Build Battle сървър ли е?",
          answer:
            "Да. Bedrock играчите влизат с адреса и порта по-горе и играят заедно с Java.",
        },
        {
          question: "Колко продължава строенето?",
          answer:
            "По подразбиране имаш 3 минути сам и 5 минути в група. Може да гласуваш за 5, 10 или 15 минути.",
        },
        {
          question: "Как се избира победителят?",
          answer:
            "В група оценяваш другите творби от 1 до 5. При дуел и двамата трябва да гласуват. Когато играеш сам, няма класиране.",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "Бий се в четири малки отбора, използвай умно комплект и блокове и остани последен.",
      heroIntro:
        "Играй бързи битки между четири отбора. Избери комплект, подготви се зад стените и помогни на Сините, Червените, Жълтите или Зелените да останат последни.",
      joinIntro:
        "Bedrock и Java споделят една опашка. В компактните арени играят до четири отбора с по трима души.",
      gameplayEyebrow: "Малки карти, бързи решения",
      gameplayHeading: "Как работи MicroBattles",
      steps: [
        {
          title: "Избери отбор",
          description: "Син, Червен, Жълт и Зелен приемат до трима играчи.",
        },
        {
          title: "Подготви комплекта",
          description:
            "Започни с избрания комплект и цветна вълна, докато стените пазят отборите.",
        },
        {
          title: "Оцелей в битката",
          description:
            "След 15 секунди стените падат. Елиминирай другите отбори и запази съотборник жив.",
        },
      ],
      highlightHeading: "Четири отбора и осем класически арени",
      highlightBody:
        "Комплекти, ограничени блокове, близък бой, асистенции и отборна игра се събират в кратки мачове с монети и опит.",
      faqs: [
        {
          question: "Колко играчи има в MicroBattles?",
          answer: "Пълен мач има до 12 играчи в четири отбора по трима.",
        },
        {
          question: "Как се печели?",
          answer:
            "Елиминирай останалите отбори. Последният отбор с жив играч печели.",
        },
        {
          question: "Има ли избор на комплект?",
          answer:
            "Да. Избираш комплект преди стените да паднат, а името и описанието му са преведени и в Bedrock менюто.",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "Използвай силно отблъскване, за да изхвърлиш противниците, и пази петте си живота.",
      heroIntro:
        "Pitchout е оригинална миниигра на Cookie Build. Изхвърляй противниците от арената с лопата и лък, пази петте си живота и остани последен.",
      joinIntro:
        "Bedrock и Java споделят арените, гласуването за карта, таблото, наградите и прогреса.",
      gameplayEyebrow: "Пет живота, един победител",
      gameplayHeading: "Как работи Pitchout",
      steps: [
        {
          title: "Гласувай за арена",
          description:
            "Избери между наличните карти, докато играчите се събират.",
        },
        {
          title: "Овладей отблъскването",
          description:
            "Използвай лопатата отблизо или лъка, за да удариш от разстояние.",
        },
        {
          title: "Пази пет живота",
          description:
            "Всяко падане отнема живот. Продължи да се биеш, докато остане един играч.",
        },
      ],
      highlightHeading: "Класическа оригинална игра на Cookie Build",
      highlightBody:
        "Три различни арени имат собствени сили на отблъскване и позиции. Мачът следи елиминации, удари и комбинации и дава монети и опит.",
      faqs: [
        {
          question: "Каква е екипировката в Pitchout?",
          answer:
            "Всеки получава дървена лопата със силно отблъскване, лък Punch и безкрайна стрела.",
        },
        {
          question: "Как се печели Pitchout?",
          answer:
            "Всеки започва с пет живота. Изхвърляй противниците, докато останеш последен.",
        },
        {
          question: "Имената на картите преведени ли са?",
          answer:
            "Да. Bedrock и Java показват локализирани имена, а вътрешните идентификатори на картите остават непроменени.",
        },
      ],
    },
    skywars: {
      cardDescription:
        "Събирай плячка на острова, строй към по-силните централни сандъци и оцелей последен.",
      heroIntro:
        "Играй класически самостоятелен SkyWars от Bedrock или Java. Започни на летящ остров, отвори сандъците, построй мост към центъра и оцелей над бездната.",
      joinIntro:
        "Bedrock и Java споделят опашки, комплекти, плячка, карти и постоянен прогрес.",
      gameplayEyebrow: "Плячка, мостове, оцеляване",
      gameplayHeading: "Как работи SkyWars в Cookie Build",
      steps: [
        {
          title: "Избери комплект",
          description: "Подготви стила си и се появи на отделен летящ остров.",
        },
        {
          title: "Събирай и строй",
          description:
            "Отвори сандъците, вземи блокове и стигни до центъра за по-силна плячка.",
        },
        {
          title: "Остани последен",
          description:
            "Бий се, избягвай бездната и надживей всички противници.",
        },
      ],
      highlightHeading: "Четири възстановени SkyWars арени",
      highlightBody:
        "Четири класически островни карти имат проверени начални позиции и по-богати централни сандъци. Участието, елиминациите и победите носят прогрес.",
      faqs: [
        {
          question: "Има ли комплекти в SkyWars?",
          answer:
            "Да. Избираш комплект преди мача; имената и съобщенията са преведени и в Bedrock, и в Java.",
        },
        {
          question: "Колко карти има?",
          answer:
            "Cookie Build върти четири възстановени класически SkyWars арени.",
        },
        {
          question: "SkyWars отборен режим ли е?",
          answer:
            "Не. Това е самостоятелна игра: всеки започва на отделен остров и последният оцелял печели.",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "Строй защити, уцелвай с лък и изтласкай територията на отбора си през арената.",
      heroIntro:
        "Влез при Сините или Червените в Turf Wars. Редувай кратки фази за строене и бой, защитавай страната си и печели територия с всеки точен изстрел.",
      joinIntro:
        "Turf Wars поддържа от 2 до 10 Bedrock и Java играчи в балансирани Син и Червен отбор.",
      gameplayEyebrow: "Строй, стреляй, завладявай",
      gameplayHeading: "Как работи Turf Wars",
      steps: [
        {
          title: "Строй 25 секунди",
          description:
            "Използвай цветна вълна в своята територия за прикритие и позиции.",
        },
        {
          title: "Бий се 90 секунди",
          description:
            "Уцелвай противниците с нечупливия лък и възстановяващата се стрела.",
        },
        {
          title: "Достигни 72 точки",
          description:
            "Всеки удар мести границата с две колони. Първият отбор с 72 печели.",
        },
      ],
      highlightHeading: "Балансиран отборен бой за всички платформи",
      highlightBody:
        "Мачовете редуват строене и бой до 12 минути. Ударите, участието и победата носят прогрес, а 60-секундно връщане пази кратките прекъсвания.",
      faqs: [
        {
          question: "Колко играчи поддържа Turf Wars?",
          answer:
            "От 2 до 10 играчи се разпределят в балансирани Син и Червен отбор.",
        },
        {
          question: "Как се печели Turf Wars?",
          answer:
            "Всеки точен изстрел мести границата с две колони. Първият отбор с 72 точки печели.",
        },
        {
          question: "Java и Bedrock играят ли заедно?",
          answer:
            "Да. И двете версии споделят мача, фазите, отборите и прогреса.",
        },
      ],
    },
  },
  es: {
    bedwars: {
      cardDescription:
        "Protege tu cama, reúne galletas, mejora tu equipo y elimina a todos los rivales.",
      heroIntro:
        "Juega a BedWars en Cookie Colosseum, una arena flotante con temática de pastelería para Java y Bedrock. Protege tu cama, reúne recursos, mejora al equipo y destruye las camas enemigas.",
      joinIntro:
        "BedWars está en beta. Los jugadores de Java y Bedrock comparten partidas de cuatro equipos con menús adaptados a cada edición.",
      gameplayEyebrow: "Camas, puentes y galletas",
      gameplayHeading: "Cómo funciona BedWars en Cookie Build",
      steps: [
        {
          title: "Protege tu cama",
          description:
            "Únete a un equipo y defiende tu isla para que tus compañeros puedan reaparecer.",
        },
        {
          title: "Reúne y mejora",
          description:
            "Consigue galletas, oro, diamantes y esmeraldas para comprar equipo, bloques y mejoras.",
        },
        {
          title: "Elimina a los rivales",
          description:
            "Construye puentes, rompe las camas enemigas y elimina a quienes ya no pueden reaparecer.",
        },
      ],
      highlightHeading: "Una tienda BedWars para Java y Bedrock",
      highlightBody:
        "Java usa una tienda de inventario y Bedrock formularios nativos, siempre con los mismos objetos, precios y reglas. Cookie Colosseum tiene cuatro bases, islas de diamantes y esmeraldas en el centro.",
      faqs: [
        {
          question: "¿Java y Bedrock pueden jugar juntos?",
          answer:
            "Sí. Las dos ediciones comparten partida, catálogo, precios y reglas.",
        },
        {
          question: "¿Para qué sirven las galletas?",
          answer:
            "Son el recurso principal de la base para bloques y equipo inicial. Las compras fuertes usan oro, diamantes y esmeraldas.",
        },
        {
          question: "¿Cómo se gana BedWars?",
          answer:
            "Protege tu cama, destruye las camas rivales y elimina a todos los jugadores que ya no pueden reaparecer.",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "Desarrolla una isla persistente, mejora su generador, completa misiones, comercia y construye con amigos.",
      heroIntro:
        "Empieza una isla persistente Cookie Orchard. Amplíala sobre el vacío, mejora el generador, completa misiones, recoge la producción, comercia en el mercado e invita a personas de confianza desde Java o Bedrock.",
      joinIntro:
        "Skyblock es un modo beta persistente para Bedrock y Java. Los menús guiados permiten gestionar isla, mejoras, almacén, misiones, cooperativa y mercado en ambas ediciones.",
      gameplayEyebrow: "Una isla, progreso duradero",
      gameplayHeading: "Cómo funciona Skyblock en Cookie Build",
      steps: [
        {
          title: "Desarrolla tu isla",
          description:
            "Cosecha 12 plantas de trigo maduro para desbloquear al granjero. Deposita los recursos en el almacén de la isla.",
        },
        {
          title: "Mejora y automatiza",
          description:
            "Recoge 32 objetos de los trabajadores. El generador de nivel II cuesta 500 monedas de isla y 128 bloques de roca disponibles en el almacén.",
        },
        {
          title: "Comercia y coopera",
          description:
            "Vende objetos admitidos, compra recursos y gestiona miembros de confianza en la cooperativa.",
        },
      ],
      highlightHeading: "Gestiona Skyblock en el juego y desde la aplicación",
      highlightBody:
        "La app muestra tu isla y el almacén. Si la gestión está activa, recoge la producción y las recompensas. Cada miembro puede reclamar una vez la misión del generador. Las monedas van al banco de la isla.",
      faqs: [
        {
          question: "¿La isla se conserva entre sesiones?",
          answer:
            "Sí. La isla, almacén, mejoras, misiones, trabajadores, anuncios y miembros se guardan de forma persistente.",
        },
        {
          question: "¿Qué puedo gestionar desde la aplicación?",
          answer:
            "Tras vincular tu jugador, la aplicación muestra la isla y solo las acciones activadas por el servidor. La gestión y las escrituras del mercado se habilitan por separado y pueden quedar en modo lectura.",
        },
        {
          question: "¿Java y Bedrock pueden compartir una isla?",
          answer:
            "Sí. Las dos ediciones usan el mismo mundo persistente y el sistema cooperativo protegido.",
        },
      ],
    },
    "build-battle": {
      headline: "Build Battle en Minecraft · Solo o con amigos",
      searchIntro: "Build Battle en Minecraft Java y Bedrock. Juega 3 min en solitario o vota con amigos.",
      cardDescription:
        "Construye en solitario o vota con amigos. Publica tu creación para compartirla en 3D.",
      heroIntro:
        "En solitario, tienes 3 minutos por defecto. En grupo, vota por las demás construcciones. Deja al menos 20 bloques sobre el suelo y activa la publicación para ver tu obra en 3D tras guardarla con éxito.",
      joinIntro:
        "Windows, Android, iOS y Java comparten las mismas partidas de Build Battle.",
      gameplayEyebrow: "Un tema, infinitas ideas",
      gameplayHeading: "Cómo funciona Build Battle",
      steps: [
        {
          title: "Vota por un tema",
          description:
            "Elige entre tres temas propuestos mientras se completa la partida.",
        },
        {
          title: "Elige cuánto tiempo construir",
          description:
            "Tienes 3 minutos por defecto en solitario y 5 en grupo. Puedes votar por 5, 10 o 15 minutos.",
        },
        {
          title: "Valora las demás obras",
          description:
            "En grupo, puntúa las otras obras del 1 al 5. En un duelo, ambos jugadores deben votar. En solitario no hay clasificación.",
        },
      ],
      highlightHeading: "Galería pública",
      highlightBody:
        "Deja al menos 20 bloques sobre el suelo y activa la publicación. Cuando se guarde tu construcción, podrás verla en 3D. La primera vez, la opción privada está seleccionada por defecto. Usa /bb galerie list para ver tus creaciones. /bb galerie off también oculta las anteriores. Al reactivar, solo se publican las nuevas.",
      faqs: [
        {
          question: "¿Es un servidor Build Battle para Bedrock?",
          answer:
            "Sí. Entra con la dirección y el puerto indicados y juega con usuarios de Java.",
        },
        {
          question: "¿Cuánto dura la fase de construcción?",
          answer:
            "Tienes 3 minutos por defecto en solitario y 5 en grupo. Puedes votar por 5, 10 o 15 minutos.",
        },
        {
          question: "¿Cómo se elige al ganador?",
          answer:
            "En grupo, puntúa las otras obras del 1 al 5. En un duelo, ambos jugadores deben votar. En solitario no hay clasificación.",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "Lucha en cuatro equipos compactos, aprovecha tu kit y tus bloques y sé el último equipo vivo.",
      heroIntro:
        "Participa en combates rápidos de cuatro equipos. Elige un kit, prepárate tras los muros y consigue que Azul, Rojo, Amarillo o Verde sea el último equipo en pie.",
      joinIntro:
        "Bedrock y Java comparten cola. Las arenas admiten cuatro equipos de hasta tres jugadores.",
      gameplayEyebrow: "Mapas compactos, decisiones rápidas",
      gameplayHeading: "Cómo funciona MicroBattles",
      steps: [
        {
          title: "Elige un equipo",
          description:
            "Azul, Rojo, Amarillo y Verde admiten hasta tres jugadores cada uno.",
        },
        {
          title: "Prepara tu kit",
          description:
            "Empieza con tu kit y lana de equipo mientras los muros separan la arena.",
        },
        {
          title: "Sobrevive al combate",
          description:
            "Los muros caen tras 15 segundos. Elimina a los otros equipos y conserva un aliado vivo.",
        },
      ],
      highlightHeading: "Cuatro equipos y ocho arenas clásicas",
      highlightBody:
        "Kits, bloques limitados, combate cercano, asistencias y juego de equipo se combinan en partidas rápidas con monedas y experiencia.",
      faqs: [
        {
          question: "¿Cuántos jugadores tiene una partida?",
          answer: "Hasta 12 jugadores repartidos en cuatro equipos de tres.",
        },
        {
          question: "¿Cómo se gana MicroBattles?",
          answer:
            "Elimina a los demás equipos. Gana el último equipo con un jugador vivo.",
        },
        {
          question: "¿Se puede elegir un kit?",
          answer:
            "Sí. Elige tu kit antes de que caigan los muros; su nombre y estado están traducidos también en Bedrock.",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "Usa armas de gran empuje para lanzar rivales al vacío mientras proteges tus cinco vidas.",
      heroIntro:
        "Pitchout es un minijuego original de Cookie Build. Lanza rivales fuera de la arena con una pala y un arco, protege tus cinco vidas y sé el último jugador en pie.",
      joinIntro:
        "Bedrock y Java comparten arenas, votación de mapas, marcador, recompensas y progreso.",
      gameplayEyebrow: "Cinco vidas, un ganador",
      gameplayHeading: "Cómo funciona Pitchout",
      steps: [
        {
          title: "Vota por una arena",
          description:
            "Elige entre los mapas disponibles mientras se llena la partida.",
        },
        {
          title: "Domina el empuje",
          description:
            "Usa la pala a corta distancia o el arco para golpear desde lejos.",
        },
        {
          title: "Protege cinco vidas",
          description:
            "Cada caída cuesta una vida. Sigue luchando hasta que quede una sola persona.",
        },
      ],
      highlightHeading: "Un clásico original de Cookie Build",
      highlightBody:
        "Tres arenas tienen distintos niveles de empuje y puntos de aparición. La partida registra eliminaciones, golpes y combos, y entrega monedas y experiencia.",
      faqs: [
        {
          question: "¿Qué equipo recibes en Pitchout?",
          answer:
            "Una pala de madera con gran empuje, un arco con Punch y una flecha infinita.",
        },
        {
          question: "¿Cómo se gana Pitchout?",
          answer:
            "Cada jugador comienza con cinco vidas. Expulsa a tus rivales hasta ser el último.",
        },
        {
          question: "¿Los mapas están traducidos?",
          answer:
            "Sí. Java y Bedrock muestran nombres localizados, pero mantienen los identificadores internos estables.",
        },
      ],
    },
    skywars: {
      cardDescription:
        "Saquea tu isla, construye hacia los cofres centrales y sobrevive a todos tus rivales.",
      heroIntro:
        "Juega partidas clásicas de SkyWars en solitario desde Bedrock o Java. Empieza en una isla flotante, saquea cofres, construye hacia el centro y evita el vacío para ganar.",
      joinIntro:
        "Bedrock y Java comparten colas, kits, botín, mapas y progreso permanente.",
      gameplayEyebrow: "Saquea, construye, sobrevive",
      gameplayHeading: "Cómo funciona SkyWars en Cookie Build",
      steps: [
        {
          title: "Elige tu kit",
          description:
            "Prepara tu estilo antes de aparecer en una isla flotante.",
        },
        {
          title: "Saquea y construye",
          description:
            "Abre cofres, consigue bloques y llega al centro para encontrar mejor botín.",
        },
        {
          title: "Sé el último",
          description:
            "Lucha, evita el vacío y sobrevive a todos los demás jugadores.",
        },
      ],
      highlightHeading: "Cuatro arenas SkyWars restauradas",
      highlightBody:
        "Cuatro mapas clásicos tienen apariciones validadas y cofres centrales mejorados. La participación, las eliminaciones y las victorias dan progreso.",
      faqs: [
        {
          question: "¿SkyWars tiene kits?",
          answer:
            "Sí. Elige un kit antes de la partida; los nombres y mensajes están traducidos en Bedrock y Java.",
        },
        {
          question: "¿Cuántos mapas hay?",
          answer:
            "Cookie Build rota cuatro arenas clásicas de SkyWars restauradas.",
        },
        {
          question: "¿Es individual o por equipos?",
          answer:
            "Es una partida individual. Cada persona empieza en una isla y gana la última superviviente.",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "Construye defensas, acierta con el arco y empuja el territorio de tu equipo por la arena.",
      heroIntro:
        "Únete a Azul o Rojo en Turf Wars. Alterna fases cortas de construcción y combate, defiende tu zona y gana territorio con cada flecha acertada.",
      joinIntro:
        "Turf Wars admite de 2 a 10 jugadores de Bedrock y Java en equipos Azul y Rojo equilibrados.",
      gameplayEyebrow: "Construye, combate, conquista",
      gameplayHeading: "Cómo funciona Turf Wars",
      steps: [
        {
          title: "Construye 25 segundos",
          description:
            "Usa lana de tu color dentro del territorio para crear cobertura y posiciones de tiro.",
        },
        {
          title: "Combate 90 segundos",
          description:
            "Acierta a los rivales con un arco irrompible y una flecha que se repone.",
        },
        {
          title: "Llega a 72 puntos",
          description:
            "Cada impacto mueve dos columnas. El primer equipo que alcance 72 gana.",
        },
      ],
      highlightHeading: "Combate equilibrado y multiplataforma",
      highlightBody:
        "Las partidas alternan construcción y combate durante un máximo de 12 minutos. Los impactos, la participación y la victoria dan progreso, y hay 60 segundos para reconectar.",
      faqs: [
        {
          question: "¿Cuántos jugadores admite Turf Wars?",
          answer: "De 2 a 10, repartidos en equipos Azul y Rojo equilibrados.",
        },
        {
          question: "¿Cómo se gana Turf Wars?",
          answer:
            "Cada impacto mueve el límite dos columnas. Gana el primer equipo que llegue a 72 puntos.",
        },
        {
          question: "¿Java y Bedrock juegan juntos?",
          answer: "Sí. Comparten partida, fases, equipos y progreso.",
        },
      ],
    },
  },
  hi: {
    bedwars: {
      cardDescription:
        "अपना बेड बचाएँ, बेकरी कुकी जुटाएँ, टीम अपग्रेड करें और सभी विरोधियों को हराएँ।",
      heroIntro:
        "Cookie Colosseum में BedWars खेलें—Java और Bedrock के लिए बेकरी थीम वाली तैरती हुई एरीना। बेड बचाएँ, संसाधन जुटाएँ, टीम अपग्रेड करें और दुश्मनों के बेड तोड़ें।",
      joinIntro:
        "BedWars अभी बीटा में है। Java और Bedrock खिलाड़ी एक ही चार-टीम मैच खेलते हैं और हर संस्करण के लिए सही मेनू मिलता है।",
      gameplayEyebrow: "बेड, पुल और बेकरी कुकी",
      gameplayHeading: "Cookie Build BedWars कैसे खेलें",
      steps: [
        {
          title: "अपना बेड बचाएँ",
          description:
            "एक टीम में जाएँ और अपने द्वीप की रक्षा करें ताकि साथी फिर से जन्म ले सकें।",
        },
        {
          title: "संसाधन और अपग्रेड",
          description:
            "कुकी, सोना, डायमंड और एमराल्ड से सामान, ब्लॉक और टीम अपग्रेड खरीदें।",
        },
        {
          title: "विरोधियों को हराएँ",
          description:
            "पुल बनाएँ, दुश्मन के बेड तोड़ें और फिर से जन्म न ले सकने वाले खिलाड़ियों को बाहर करें।",
        },
      ],
      highlightHeading: "Java और Bedrock के लिए BedWars दुकान",
      highlightBody:
        "Java में इन्वेंटरी दुकान और Bedrock में नेटिव फ़ॉर्म हैं, लेकिन सामान, कीमत और नियम समान हैं। Cookie Colosseum में चार बेस, डायमंड द्वीप और बीच में एमराल्ड हैं।",
      faqs: [
        {
          question: "क्या Java और Bedrock साथ खेल सकते हैं?",
          answer:
            "हाँ। दोनों संस्करण एक ही मैच, कैटलॉग, कीमत और नियम साझा करते हैं।",
        },
        {
          question: "कुकी किस काम आती हैं?",
          answer:
            "यह बेस का मुख्य संसाधन है जिससे शुरुआती ब्लॉक और सामान खरीदे जाते हैं। बेहतर चीज़ों के लिए सोना, डायमंड और एमराल्ड चाहिए।",
        },
        {
          question: "BedWars कैसे जीतें?",
          answer:
            "अपना बेड बचाएँ, दूसरी टीमों के बेड तोड़ें और फिर सभी बाकी खिलाड़ियों को हराएँ।",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "स्थायी द्वीप बढ़ाएँ, जनरेटर अपग्रेड करें, क्वेस्ट पूरी करें, व्यापार करें और दोस्तों के साथ बनाएँ।",
      heroIntro:
        "Cookie Orchard का स्थायी द्वीप शुरू करें। शून्य के ऊपर फैलाएँ, जनरेटर अपग्रेड करें, क्वेस्ट पूरी करें, वर्कर उत्पादन लें, बाज़ार में व्यापार करें और Java या Bedrock के भरोसेमंद दोस्तों को बुलाएँ।",
      joinIntro:
        "Skyblock, Bedrock और Java का स्थायी बीटा मोड है। गाइड वाले मेनू दोनों संस्करणों पर द्वीप, अपग्रेड, स्टोरेज, क्वेस्ट, co-op और बाज़ार चलाना आसान बनाते हैं।",
      gameplayEyebrow: "एक द्वीप, लंबे समय की प्रगति",
      gameplayHeading: "Cookie Build Skyblock कैसे चलता है",
      steps: [
        {
          title: "द्वीप बढ़ाएँ",
          description:
            "किसान को अनलॉक करने के लिए 12 पके गेहूँ के पौधे काटें। संसाधनों को द्वीप के गोदाम में जमा करें।",
        },
        {
          title: "अपग्रेड और ऑटोमेट करें",
          description:
            "कामगारों से 32 वस्तुएँ इकट्ठी करें। लेवल II जनरेटर के लिए द्वीप के 500 सिक्के और गोदाम में 128 उपलब्ध कोबलस्टोन ब्लॉक चाहिए।",
        },
        {
          title: "व्यापार और सहयोग करें",
          description:
            "समर्थित सामान बेचें, संसाधन खरीदें और भरोसेमंद co-op सदस्य सँभालें।",
        },
      ],
      highlightHeading: "गेम और मोबाइल ऐप से Skyblock सँभालें",
      highlightBody:
        "ऐप में द्वीप और गोदाम देखें। प्रबंधन उपलब्ध हो तो वस्तुएँ और इनाम लें। हर सदस्य जनरेटर के मिशन का इनाम एक बार ले सकता है। सिक्के द्वीप के बैंक में जाते हैं।",
      faqs: [
        {
          question: "क्या द्वीप अगली बार भी रहता है?",
          answer:
            "हाँ। द्वीप, स्टोरेज, अपग्रेड, क्वेस्ट, वर्कर, लिस्टिंग और co-op सदस्य स्थायी रूप से सहेजे जाते हैं।",
        },
        {
          question: "ऐप से क्या सँभाल सकते हैं?",
          answer:
            "खिलाड़ी लिंक करने के बाद ऐप द्वीप और केवल सर्वर द्वारा चालू क्रियाएँ दिखाता है। प्रबंधन और बाज़ार लेखन अलग-अलग चालू होते हैं और केवल पढ़ने योग्य रह सकते हैं।",
        },
        {
          question: "क्या Java और Bedrock एक द्वीप साझा कर सकते हैं?",
          answer:
            "हाँ। दोनों संस्करण एक ही स्थायी दुनिया और सुरक्षित co-op प्रणाली इस्तेमाल करते हैं।",
        },
      ],
    },
    "build-battle": {
      headline: "Minecraft Build Battle · अकेले या दोस्तों के साथ",
      searchIntro: "Minecraft Java और Bedrock पर Build Battle खेलें। अकेले 3 मिनट खेलें या दोस्तों के साथ वोट दें।",
      cardDescription:
        "अकेले बनाएँ या दोस्तों के साथ वोट दें। रचना प्रकाशित करके उसे 3D में साझा करें।",
      heroIntro:
        "अकेले खेलने पर डिफ़ॉल्ट समय 3 मिनट है। समूह में दूसरे खिलाड़ियों के निर्माण को अंक दें। फ़र्श के ऊपर कम से कम 20 ब्लॉक रखें और प्रकाशन चालू करें। सफलतापूर्वक सहेजने पर निर्माण 3D में देखें।",
      joinIntro:
        "Windows, Android, iOS और Java खिलाड़ी एक ही Build Battle मैच खेलते हैं।",
      gameplayEyebrow: "एक थीम, अनगिनत विचार",
      gameplayHeading: "Build Battle कैसे चलता है",
      steps: [
        {
          title: "थीम चुनें",
          description:
            "मैच भरते समय तीन सुझाई गई थीम में से एक के लिए वोट करें।",
        },
        {
          title: "निर्माण का समय चुनें",
          description:
            "अकेले डिफ़ॉल्ट समय 3 मिनट और समूह में 5 मिनट है। आप 5, 10 या 15 मिनट के लिए वोट दे सकते हैं।",
        },
        {
          title: "दूसरे निर्माण को अंक दें",
          description:
            "समूह में दूसरे निर्माण को 1 से 5 अंक दें। दो खिलाड़ियों के मुकाबले में दोनों को वोट देना होता है। अकेले खेलने पर रैंक नहीं मिलती।",
        },
      ],
      highlightHeading: "सार्वजनिक गैलरी",
      highlightBody:
        "फ़र्श के ऊपर कम से कम 20 ब्लॉक रखें और प्रकाशन चालू करें। सफलतापूर्वक सेव होने पर अपनी रचना 3D में देखें। पहली बार निजी विकल्प पहले से चुना होता है। /bb galerie list से अपनी रचनाएँ खोजें। /bb galerie off पुरानी रचनाओं को भी निजी बनाता है। फिर से चालू करने पर सिर्फ़ नई रचनाएँ प्रकाशित होंगी।",
      faqs: [
        {
          question: "क्या यह Bedrock Build Battle सर्वर है?",
          answer:
            "हाँ। ऊपर दिए पते और पोर्ट से जुड़ें और Java खिलाड़ियों के साथ खेलें।",
        },
        {
          question: "निर्माण के लिए कितना समय मिलता है?",
          answer: "अकेले डिफ़ॉल्ट समय 3 मिनट और समूह में 5 मिनट है। आप 5, 10 या 15 मिनट के लिए वोट दे सकते हैं।",
        },
        {
          question: "विजेता कैसे चुना जाता है?",
          answer:
            "समूह में दूसरे निर्माण को 1 से 5 अंक दें। दो खिलाड़ियों के मुकाबले में दोनों को वोट देना होता है। अकेले खेलने पर रैंक नहीं मिलती।",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "चार छोटी टीमों में लड़ें, किट और ब्लॉक समझदारी से इस्तेमाल करें और आखिरी टीम बनें।",
      heroIntro:
        "चार टीमों की तेज़ Minecraft लड़ाई खेलें। किट चुनें, दीवारों के पीछे तैयारी करें और नीली, लाल, पीली या हरी टीम को आखिरी जीवित टीम बनाएँ।",
      joinIntro:
        "Bedrock और Java की कतार एक है। एरीना में चार टीमों के अधिकतम तीन-तीन खिलाड़ी होते हैं।",
      gameplayEyebrow: "छोटी मैप, तेज़ फैसले",
      gameplayHeading: "MicroBattles कैसे चलता है",
      steps: [
        {
          title: "चार टीमों में से चुनें",
          description:
            "नीली, लाल, पीली और हरी टीम में अधिकतम तीन खिलाड़ी होते हैं।",
        },
        {
          title: "किट तैयार रखें",
          description:
            "अपनी किट और टीम के रंग की ऊन पाएँ, जबकि दीवारें टीमों को अलग रखती हैं।",
        },
        {
          title: "लड़ाई में बचें",
          description:
            "15 सेकंड बाद दीवारें गिरती हैं। दूसरी टीमों को हराएँ और कम से कम एक साथी जीवित रखें।",
        },
      ],
      highlightHeading: "चार टीमें और आठ क्लासिक एरीना",
      highlightBody:
        "किट, सीमित ब्लॉक, नज़दीकी लड़ाई, सहायता और टीमवर्क तेज़ मैच में मिलते हैं और कॉइन व अनुभव देते हैं।",
      faqs: [
        {
          question: "MicroBattles में कितने खिलाड़ी होते हैं?",
          answer: "पूरे मैच में 12 खिलाड़ी तक, चार टीमों में तीन-तीन।",
        },
        {
          question: "MicroBattles कैसे जीतें?",
          answer:
            "दूसरी टीमों को हराएँ। जीवित खिलाड़ी वाली आखिरी टीम जीतती है।",
        },
        {
          question: "क्या किट चुन सकते हैं?",
          answer:
            "हाँ। दीवारें गिरने से पहले किट चुनें; नाम और स्थिति Bedrock में भी अनुवादित हैं।",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "तेज़ नॉकबैक हथियारों से विरोधियों को नीचे गिराएँ और अपनी पाँच जान बचाएँ।",
      heroIntro:
        "Pitchout, Cookie Build का खास नॉकबैक मिनी-गेम है। फावड़े और धनुष से विरोधियों को एरीना से बाहर करें, पाँच जान बचाएँ और आखिरी खिलाड़ी बनें।",
      joinIntro:
        "Bedrock और Java एक ही एरीना, मैप वोट, स्कोरबोर्ड, इनाम और प्रगति साझा करते हैं।",
      gameplayEyebrow: "पाँच जान, एक विजेता",
      gameplayHeading: "Pitchout कैसे चलता है",
      steps: [
        {
          title: "एरीना चुनें",
          description: "मैच भरते समय उपलब्ध Pitchout मैप के लिए वोट करें।",
        },
        {
          title: "नॉकबैक सीखें",
          description: "पास में फावड़ा या दूर से धनुष इस्तेमाल करें।",
        },
        {
          title: "पाँच जान बचाएँ",
          description:
            "हर गिरावट पर एक जान जाती है। सिर्फ़ एक खिलाड़ी बचने तक लड़ें।",
        },
      ],
      highlightHeading: "Cookie Build का क्लासिक खास गेम",
      highlightBody:
        "तीन अलग एरीना में अलग नॉकबैक और स्पॉन हैं। मैच एलिमिनेशन, नॉकबैक और कॉम्बो गिनता है और कॉइन व अनुभव देता है।",
      faqs: [
        {
          question: "Pitchout में कौन सा सामान मिलता है?",
          answer: "तेज़ नॉकबैक वाला लकड़ी का फावड़ा, Punch धनुष और अनंत तीर।",
        },
        {
          question: "Pitchout कैसे जीतें?",
          answer:
            "हर खिलाड़ी पाँच जान से शुरू करता है। विरोधियों को बाहर करते रहें और आखिरी खिलाड़ी बनें।",
        },
        {
          question: "क्या मैप के नाम अनुवादित हैं?",
          answer:
            "हाँ। Java और Bedrock स्थानीय नाम दिखाते हैं और अंदरूनी मैप ID स्थिर रहती है।",
        },
      ],
    },
    skywars: {
      cardDescription:
        "अपने द्वीप से सामान लें, बीच के बेहतर चेस्ट तक पुल बनाएँ और सबसे आखिर तक बचें।",
      heroIntro:
        "Bedrock या Java से क्लासिक एकल SkyWars खेलें। अपने तैरते द्वीप पर चेस्ट खोलें, बीच तक पुल बनाएँ, विरोधियों से लड़ें और शून्य में गिरने से बचें।",
      joinIntro:
        "Bedrock और Java एक ही कतार, किट, चेस्ट सामान, मैप और स्थायी प्रगति साझा करते हैं।",
      gameplayEyebrow: "सामान, पुल, जीत",
      gameplayHeading: "Cookie Build SkyWars कैसे चलता है",
      steps: [
        {
          title: "अपनी किट चुनें",
          description:
            "मैच से पहले खेलने का तरीका चुनें और अलग तैरते द्वीप पर शुरू करें।",
        },
        {
          title: "सामान लें और पुल बनाएँ",
          description:
            "चेस्ट खोलें, ब्लॉक जुटाएँ और बेहतर सामान के लिए बीच में जाएँ।",
        },
        {
          title: "आखिरी खिलाड़ी बनें",
          description:
            "विरोधियों से लड़ें, शून्य से बचें और सबसे आखिर तक जीवित रहें।",
        },
      ],
      highlightHeading: "चार बहाल किए गए SkyWars एरीना",
      highlightBody:
        "चार क्लासिक द्वीप मैप में जाँचे हुए स्पॉन और बेहतर बीच के चेस्ट हैं। खेलना, एलिमिनेशन और जीत प्रगति देते हैं।",
      faqs: [
        {
          question: "क्या SkyWars में किट हैं?",
          answer:
            "हाँ। मैच से पहले किट चुनें; नाम और संदेश Bedrock व Java दोनों में अनुवादित हैं।",
        },
        {
          question: "कितनी मैप उपलब्ध हैं?",
          answer:
            "Cookie Build में चार बहाल की गई क्लासिक SkyWars एरीना घूमती हैं।",
        },
        {
          question: "यह एकल है या टीम?",
          answer:
            "यह हर खिलाड़ी की अलग लड़ाई है। हर खिलाड़ी अलग द्वीप पर शुरू करता है और आखिरी जीवित खिलाड़ी जीतता है।",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "सुरक्षा बनाएँ, धनुष से निशाना लगाएँ और अपनी टीम की ज़मीन आगे बढ़ाएँ।",
      heroIntro:
        "Turf Wars में नीली या लाल टीम से जुड़ें। छोटी निर्माण और लड़ाई की बारी-बारी वाली अवधि में अपनी ओर बचाएँ और हर सही तीर से ज़मीन जीतें।",
      joinIntro:
        "Turf Wars में 2 से 10 Bedrock और Java खिलाड़ी संतुलित नीली और लाल टीमों में खेलते हैं।",
      gameplayEyebrow: "बनाएँ, लड़ें, ज़मीन जीतें",
      gameplayHeading: "Turf Wars कैसे चलता है",
      steps: [
        {
          title: "25 सेकंड बनाएँ",
          description:
            "अपनी ज़मीन पर टीम की ऊन से सुरक्षा और निशाना लगाने की जगह बनाएँ।",
        },
        {
          title: "90 सेकंड लड़ें",
          description:
            "न टूटने वाले धनुष और वापस मिलने वाले तीर से विरोधियों को लगाएँ।",
        },
        {
          title: "72 अंक तक पहुँचें",
          description:
            "हर निशाना सीमा को दो कॉलम बढ़ाता है। 72 अंक पाने वाली पहली टीम जीतती है।",
        },
      ],
      highlightHeading: "संतुलित क्रॉस-प्लेटफ़ॉर्म टीम लड़ाई",
      highlightBody:
        "मैच अधिकतम 12 मिनट तक निर्माण और लड़ाई के बीच बदलता है। निशाने, भागीदारी और जीत प्रगति देते हैं; दोबारा जुड़ने के लिए 60 सेकंड मिलते हैं।",
      faqs: [
        {
          question: "Turf Wars में कितने खिलाड़ी हो सकते हैं?",
          answer: "2 से 10 खिलाड़ी संतुलित नीली और लाल टीमों में बँटते हैं।",
        },
        {
          question: "Turf Wars कैसे जीतें?",
          answer:
            "हर निशाना सीमा दो कॉलम बढ़ाता है। 72 अंक तक पहुँचने वाली पहली टीम जीतती है।",
        },
        {
          question: "क्या Java और Bedrock साथ खेलते हैं?",
          answer: "हाँ। दोनों संस्करण मैच, चरण, टीम और प्रगति साझा करते हैं।",
        },
      ],
    },
  },
  "pt-BR": {
    bedwars: {
      cardDescription:
        "Proteja sua cama, colete cookies, melhore a equipe e elimine todos os rivais.",
      heroIntro:
        "Jogue BedWars no Cookie Colosseum, uma arena flutuante com tema de confeitaria para Java e Bedrock. Proteja a cama, colete recursos, melhore a equipe e quebre as camas adversárias.",
      joinIntro:
        "BedWars está em beta. Jogadores Java e Bedrock compartilham partidas de quatro equipes com menus adaptados para cada edição.",
      gameplayEyebrow: "Camas, pontes e cookies",
      gameplayHeading: "Como funciona o BedWars do Cookie Build",
      steps: [
        {
          title: "Proteja sua cama",
          description:
            "Entre em uma equipe e defenda sua ilha para que os aliados possam renascer.",
        },
        {
          title: "Colete e melhore",
          description:
            "Use cookies, ouro, diamantes e esmeraldas para comprar equipamentos, blocos e melhorias.",
        },
        {
          title: "Elimine os rivais",
          description:
            "Construa pontes, quebre as camas adversárias e elimine quem não pode mais renascer.",
        },
      ],
      highlightHeading: "Uma loja BedWars para Java e Bedrock",
      highlightBody:
        "Java usa loja de inventário e Bedrock formulários nativos, sempre com os mesmos itens, preços e regras. O Cookie Colosseum tem quatro bases, ilhas de diamante e esmeraldas no centro.",
      faqs: [
        {
          question: "Java e Bedrock podem jogar juntos?",
          answer:
            "Sim. As duas edições compartilham a partida, o catálogo, os preços e as regras.",
        },
        {
          question: "Para que servem os cookies?",
          answer:
            "São o recurso principal da base para blocos e equipamentos iniciais. Compras fortes usam ouro, diamantes e esmeraldas.",
        },
        {
          question: "Como vencer BedWars?",
          answer:
            "Proteja sua cama, destrua as camas rivais e elimine todos os jogadores que não podem mais renascer.",
        },
      ],
    },
    skyblock: {
      cardDescription:
        "Desenvolva uma ilha persistente, melhore o gerador, conclua missões, negocie e construa com amigos.",
      heroIntro:
        "Comece uma ilha persistente Cookie Orchard. Expanda sobre o vazio, melhore o gerador, conclua missões, recolha a produção, negocie no mercado e convide pessoas de confiança do Java ou Bedrock.",
      joinIntro:
        "Skyblock é um modo beta persistente para Bedrock e Java. Menus guiados permitem administrar ilha, melhorias, armazenamento, missões, cooperativa e mercado nas duas edições.",
      gameplayEyebrow: "Uma ilha, progresso duradouro",
      gameplayHeading: "Como funciona o Skyblock do Cookie Build",
      steps: [
        {
          title: "Desenvolva sua ilha",
          description:
            "Colha 12 pés de trigo maduro para liberar o fazendeiro. Deposite os recursos no armazém da ilha.",
        },
        {
          title: "Melhore e automatize",
          description:
            "Recolha 32 itens dos trabalhadores. O gerador de nível II custa 500 moedas da ilha e 128 blocos de pedregulho disponíveis no armazém.",
        },
        {
          title: "Negocie e coopere",
          description:
            "Venda itens aceitos, compre recursos e administre membros confiáveis da cooperativa.",
        },
      ],
      highlightHeading: "Gerencie o Skyblock no jogo e pelo aplicativo",
      highlightBody:
        "O app mostra a ilha e o armazém. Com o gerenciamento ativo, recolha itens e recompensas. Cada membro pode resgatar a recompensa do gerador uma vez. As moedas vão para o banco da ilha.",
      faqs: [
        {
          question: "A ilha continua entre as sessões?",
          answer:
            "Sim. Ilha, armazenamento, melhorias, missões, trabalhadores, anúncios e membros são salvos de forma persistente.",
        },
        {
          question: "O que posso gerenciar pelo aplicativo?",
          answer:
            "Depois de vincular seu jogador, o aplicativo mostra a ilha e apenas as ações ativadas pelo servidor. Gerenciamento e escritas do mercado são liberados separadamente e podem permanecer somente leitura.",
        },
        {
          question: "Java e Bedrock podem compartilhar uma ilha?",
          answer:
            "Sim. As duas edições usam o mesmo mundo persistente e o sistema cooperativo protegido.",
        },
      ],
    },
    "build-battle": {
      headline: "Build Battle no Minecraft · Jogue só ou com amigos",
      searchIntro: "Build Battle no Minecraft Java e Bedrock. Jogue 3 min no modo solo ou vote com amigos.",
      cardDescription:
        "Construa só ou vote com os amigos. Publique sua criação para compartilhá-la em 3D.",
      heroIntro:
        "No modo solo, você tem 3 minutos por padrão. Em grupo, vote nas outras construções. Deixe pelo menos 20 blocos acima do chão e ative a publicação para ver sua criação em 3D depois de salvá-la com sucesso.",
      joinIntro:
        "Windows, Android, iOS e Java compartilham as mesmas partidas de Build Battle.",
      gameplayEyebrow: "Um tema, infinitas ideias",
      gameplayHeading: "Como funciona o Build Battle",
      steps: [
        {
          title: "Vote em um tema",
          description:
            "Escolha entre três temas enquanto a partida recebe jogadores.",
        },
        {
          title: "Escolha o tempo de construção",
          description:
            "Por padrão, você tem 3 minutos no modo solo e 5 em grupo. É possível votar em 5, 10 ou 15 minutos.",
        },
        {
          title: "Avalie as outras construções",
          description:
            "Em grupo, dê uma nota de 1 a 5 às outras construções. Em um duelo, os dois participantes precisam votar. No modo solo, não há classificação.",
        },
      ],
      highlightHeading: "Galeria pública",
      highlightBody:
        "Deixe pelo menos 20 blocos acima do chão e ative a publicação. Quando sua construção for salva, você poderá vê-la em 3D. Na primeira escolha, sua criação fica privada por padrão. Use /bb galerie list para ver suas construções. /bb galerie off também torna as anteriores privadas. Ao reativar, só as próximas serão publicadas.",
      faqs: [
        {
          question: "É um servidor Build Battle para Bedrock?",
          answer:
            "Sim. Entre com o endereço e a porta informados e jogue com pessoas no Java.",
        },
        {
          question: "Quanto dura a construção?",
          answer:
            "Por padrão, você tem 3 minutos no modo solo e 5 em grupo. É possível votar em 5, 10 ou 15 minutos.",
        },
        {
          question: "Como o vencedor é escolhido?",
          answer:
            "Em grupo, dê uma nota de 1 a 5 às outras construções. Em um duelo, os dois participantes precisam votar. No modo solo, não há classificação.",
        },
      ],
    },
    microbattles: {
      cardDescription:
        "Lute em quatro equipes compactas, use bem seu kit e blocos e seja a última equipe viva.",
      heroIntro:
        "Jogue batalhas rápidas entre quatro equipes. Escolha um kit, prepare-se atrás das paredes e faça Azul, Vermelho, Amarelo ou Verde ser a última equipe viva.",
      joinIntro:
        "Bedrock e Java compartilham a fila. As arenas recebem quatro equipes de até três jogadores.",
      gameplayEyebrow: "Mapas compactos, decisões rápidas",
      gameplayHeading: "Como funciona o MicroBattles",
      steps: [
        {
          title: "Escolha uma equipe",
          description:
            "Azul, Vermelho, Amarelo e Verde recebem até três jogadores cada.",
        },
        {
          title: "Prepare seu kit",
          description:
            "Comece com seu kit e lã da equipe enquanto as paredes dividem a arena.",
        },
        {
          title: "Sobreviva à batalha",
          description:
            "As paredes caem após 15 segundos. Elimine as outras equipes e mantenha um aliado vivo.",
        },
      ],
      highlightHeading: "Quatro equipes e oito arenas clássicas",
      highlightBody:
        "Kits, blocos limitados, combate próximo, assistências e trabalho em equipe se unem em partidas rápidas com moedas e experiência.",
      faqs: [
        {
          question: "Quantos jogadores há em uma partida?",
          answer: "Até 12 jogadores em quatro equipes de três.",
        },
        {
          question: "Como vencer MicroBattles?",
          answer:
            "Elimine as outras equipes. A última equipe com alguém vivo vence.",
        },
        {
          question: "Posso escolher um kit?",
          answer:
            "Sim. Escolha antes das paredes caírem; nome e estado estão traduzidos também no Bedrock.",
        },
      ],
    },
    pitchout: {
      cardDescription:
        "Use armas de forte repulsão para jogar rivais no vazio e proteja suas cinco vidas.",
      heroIntro:
        "Pitchout é um minijogo original do Cookie Build. Jogue rivais para fora da arena com uma pá e um arco, proteja suas cinco vidas e seja a última pessoa viva.",
      joinIntro:
        "Bedrock e Java compartilham arenas, votação de mapas, placar, recompensas e progresso.",
      gameplayEyebrow: "Cinco vidas, um vencedor",
      gameplayHeading: "Como funciona o Pitchout",
      steps: [
        {
          title: "Vote em uma arena",
          description:
            "Escolha entre os mapas disponíveis enquanto a partida enche.",
        },
        {
          title: "Domine a repulsão",
          description: "Use a pá de perto ou o arco para atingir de longe.",
        },
        {
          title: "Proteja cinco vidas",
          description:
            "Cada queda custa uma vida. Continue lutando até sobrar uma pessoa.",
        },
      ],
      highlightHeading: "Um clássico original do Cookie Build",
      highlightBody:
        "Três arenas têm forças de repulsão e pontos de início diferentes. A partida registra eliminações, golpes e combos e entrega moedas e experiência.",
      faqs: [
        {
          question: "Quais itens recebo no Pitchout?",
          answer:
            "Uma pá de madeira com forte repulsão, arco com Punch e uma flecha infinita.",
        },
        {
          question: "Como vencer Pitchout?",
          answer:
            "Cada jogador começa com cinco vidas. Derrube os rivais até ser o último.",
        },
        {
          question: "Os mapas estão traduzidos?",
          answer:
            "Sim. Java e Bedrock mostram nomes localizados e mantêm os identificadores internos estáveis.",
        },
      ],
    },
    skywars: {
      cardDescription:
        "Saqueie sua ilha, construa até os baús centrais e sobreviva a todos os rivais.",
      heroIntro:
        "Jogue SkyWars solo pelo Bedrock ou Java. Comece em uma ilha flutuante, saqueie baús, construa até o centro, enfrente rivais e evite o vazio para vencer.",
      joinIntro:
        "Bedrock e Java compartilham filas, kits, saque, mapas e progresso permanente.",
      gameplayEyebrow: "Saqueie, construa, sobreviva",
      gameplayHeading: "Como funciona o SkyWars do Cookie Build",
      steps: [
        {
          title: "Escolha seu kit",
          description:
            "Prepare seu estilo antes de aparecer em uma ilha flutuante.",
        },
        {
          title: "Saqueie e construa",
          description:
            "Abra baús, colete blocos e chegue ao centro para encontrar itens melhores.",
        },
        {
          title: "Seja o último",
          description:
            "Lute, evite o vazio e sobreviva a todos os outros jogadores.",
        },
      ],
      highlightHeading: "Quatro arenas SkyWars restauradas",
      highlightBody:
        "Quatro mapas clássicos têm pontos iniciais validados e baús centrais melhores. Participação, eliminações e vitórias geram progresso.",
      faqs: [
        {
          question: "SkyWars tem kits?",
          answer:
            "Sim. Escolha um kit antes da partida; nomes e mensagens estão traduzidos no Bedrock e Java.",
        },
        {
          question: "Quantos mapas existem?",
          answer:
            "O Cookie Build alterna quatro arenas clássicas de SkyWars restauradas.",
        },
        {
          question: "É solo ou em equipe?",
          answer:
            "É solo. Cada pessoa começa em uma ilha e a última sobrevivente vence.",
        },
      ],
    },
    turfwars: {
      cardDescription:
        "Construa defesas, acerte flechas e empurre o território da sua equipe pela arena.",
      heroIntro:
        "Entre na equipe Azul ou Vermelha em Turf Wars. Alterne fases curtas de construção e combate, defenda seu lado e conquiste território a cada flecha certeira.",
      joinIntro:
        "Turf Wars recebe de 2 a 10 jogadores Bedrock e Java em equipes Azul e Vermelha equilibradas.",
      gameplayEyebrow: "Construa, lute, conquiste",
      gameplayHeading: "Como funciona o Turf Wars",
      steps: [
        {
          title: "Construa por 25 segundos",
          description:
            "Use a lã da equipe dentro do território para criar cobertura e posições de tiro.",
        },
        {
          title: "Lute por 90 segundos",
          description:
            "Acerte rivais com um arco indestrutível e uma flecha que reaparece.",
        },
        {
          title: "Chegue a 72 pontos",
          description:
            "Cada acerto move duas colunas. A primeira equipe com 72 vence.",
        },
      ],
      highlightHeading: "Combate equilibrado e multiplataforma",
      highlightBody:
        "As partidas alternam construção e combate por até 12 minutos. Acertos, participação e vitória geram progresso, e há 60 segundos para reconectar.",
      faqs: [
        {
          question: "Quantos jogadores Turf Wars aceita?",
          answer:
            "De 2 a 10, divididos em equipes Azul e Vermelha equilibradas.",
        },
        {
          question: "Como vencer Turf Wars?",
          answer:
            "Cada acerto move o limite duas colunas. A primeira equipe a chegar a 72 pontos vence.",
        },
        {
          question: "Java e Bedrock jogam juntos?",
          answer: "Sim. Compartilham partida, fases, equipes e progresso.",
        },
      ],
    },
  },
};

const localeTemplates = {
  fr: {
    seoTitle: (name: string) =>
      `Serveur Minecraft Bedrock ${name} | Cookie Build`,
    meta: (name: string) =>
      `Joue gratuitement à ${name} sur Minecraft Bedrock et Java. Rejoins ${COOKIE_BUILD_SERVER_IP}, port Bedrock ${COOKIE_BUILD_BEDROCK_PORT}.`,
    h1: (name: string) => `Serveur Minecraft ${name} pour Bedrock et Java`,
    joinHeading: (name: string) => `Jouer à ${name} sur Minecraft Bedrock`,
    joinQuestion: (name: string) =>
      `Comment rejoindre ${name} depuis Minecraft Bedrock ?`,
    joinAnswer: (name: string) =>
      `Ajoute ${COOKIE_BUILD_SERVER_IP} avec le port ${COOKIE_BUILD_BEDROCK_PORT}, rejoins Cookie Build puis choisis ${name} dans le lobby.`,
    badge: "Disponible · Gratuit",
    imageAlt: (name: string) => `Carte Minecraft ${name} sur Cookie Build`,
  },
  de: {
    seoTitle: (name: string) =>
      `${name} Minecraft-Bedrock-Server | Cookie Build`,
    meta: (name: string) =>
      `Spiele ${name} kostenlos mit Minecraft Bedrock und Java. Tritt ${COOKIE_BUILD_SERVER_IP} über Bedrock-Port ${COOKIE_BUILD_BEDROCK_PORT} bei.`,
    h1: (name: string) => `${name} Minecraft-Server für Bedrock und Java`,
    joinHeading: (name: string) => `${name} mit Minecraft Bedrock spielen`,
    joinQuestion: (name: string) =>
      `Wie trete ich ${name} mit Minecraft Bedrock bei?`,
    joinAnswer: (name: string) =>
      `Füge ${COOKIE_BUILD_SERVER_IP} mit Port ${COOKIE_BUILD_BEDROCK_PORT} hinzu, tritt Cookie Build bei und wähle ${name} in der Lobby.`,
    badge: "Jetzt verfügbar · Kostenlos",
    imageAlt: (name: string) => `${name}-Minecraft-Karte auf Cookie Build`,
  },
  it: {
    seoTitle: (name: string) =>
      `Server Minecraft Bedrock ${name} | Cookie Build`,
    meta: (name: string) =>
      `Gioca gratis a ${name} su Minecraft Bedrock e Java. Entra su ${COOKIE_BUILD_SERVER_IP}, porta Bedrock ${COOKIE_BUILD_BEDROCK_PORT}.`,
    h1: (name: string) => `Server Minecraft ${name} per Bedrock e Java`,
    joinHeading: (name: string) => `Gioca a ${name} su Minecraft Bedrock`,
    joinQuestion: (name: string) =>
      `Come entro in ${name} da Minecraft Bedrock?`,
    joinAnswer: (name: string) =>
      `Aggiungi ${COOKIE_BUILD_SERVER_IP} con la porta ${COOKIE_BUILD_BEDROCK_PORT}, entra in Cookie Build e scegli ${name} nella lobby.`,
    badge: "Disponibile · Gratis",
    imageAlt: (name: string) => `Mappa Minecraft ${name} su Cookie Build`,
  },
  bg: {
    seoTitle: (name: string) =>
      `${name} Minecraft Bedrock сървър | Cookie Build`,
    meta: (name: string) =>
      `Играй ${name} безплатно на Minecraft Bedrock и Java в ${COOKIE_BUILD_SERVER_IP}, Bedrock порт ${COOKIE_BUILD_BEDROCK_PORT}.`,
    h1: (name: string) => `${name} Minecraft сървър за Bedrock и Java`,
    joinHeading: (name: string) => `Играй ${name} с Minecraft Bedrock`,
    joinQuestion: (name: string) =>
      `Как да вляза в ${name} от Minecraft Bedrock?`,
    joinAnswer: (name: string) =>
      `Добави ${COOKIE_BUILD_SERVER_IP} с порт ${COOKIE_BUILD_BEDROCK_PORT}, влез в Cookie Build и избери ${name} в лобито.`,
    badge: "Достъпно · Безплатно",
    imageAlt: (name: string) => `${name} Minecraft карта в Cookie Build`,
  },
  es: {
    seoTitle: (name: string) =>
      `Servidor ${name} Minecraft Bedrock | Cookie Build`,
    meta: (name: string) =>
      `Juega gratis a ${name} en Minecraft Bedrock y Java. Entra en ${COOKIE_BUILD_SERVER_IP}, puerto Bedrock ${COOKIE_BUILD_BEDROCK_PORT}.`,
    h1: (name: string) => `Servidor ${name} de Minecraft para Bedrock y Java`,
    joinHeading: (name: string) => `Juega a ${name} en Minecraft Bedrock`,
    joinQuestion: (name: string) =>
      `¿Cómo entro a ${name} desde Minecraft Bedrock?`,
    joinAnswer: (name: string) =>
      `Añade ${COOKIE_BUILD_SERVER_IP} con el puerto ${COOKIE_BUILD_BEDROCK_PORT}, entra en Cookie Build y elige ${name} en el lobby.`,
    badge: "Disponible · Gratis",
    imageAlt: (name: string) => `Mapa de Minecraft ${name} en Cookie Build`,
  },
  hi: {
    seoTitle: (name: string) =>
      `${name} Minecraft Bedrock सर्वर | Cookie Build`,
    meta: (name: string) =>
      `${name} को Minecraft Bedrock और Java पर मुफ्त खेलें। ${COOKIE_BUILD_SERVER_IP}, Bedrock पोर्ट ${COOKIE_BUILD_BEDROCK_PORT} से जुड़ें।`,
    h1: (name: string) => `Bedrock और Java के लिए ${name} Minecraft सर्वर`,
    joinHeading: (name: string) => `Minecraft Bedrock पर ${name} खेलें`,
    joinQuestion: (name: string) => `Minecraft Bedrock से ${name} कैसे खेलें?`,
    joinAnswer: (name: string) =>
      `${COOKIE_BUILD_SERVER_IP} को पोर्ट ${COOKIE_BUILD_BEDROCK_PORT} के साथ जोड़ें, Cookie Build से जुड़ें और लॉबी में ${name} चुनें।`,
    badge: "अभी उपलब्ध · मुफ्त",
    imageAlt: (name: string) => `Cookie Build में ${name} Minecraft मैप`,
  },
  "pt-BR": {
    seoTitle: (name: string) =>
      `Servidor ${name} Minecraft Bedrock | Cookie Build`,
    meta: (name: string) =>
      `Jogue ${name} grátis no Minecraft Bedrock e Java. Entre em ${COOKIE_BUILD_SERVER_IP}, porta Bedrock ${COOKIE_BUILD_BEDROCK_PORT}.`,
    h1: (name: string) => `Servidor ${name} de Minecraft para Bedrock e Java`,
    joinHeading: (name: string) => `Jogue ${name} no Minecraft Bedrock`,
    joinQuestion: (name: string) =>
      `Como entrar em ${name} pelo Minecraft Bedrock?`,
    joinAnswer: (name: string) =>
      `Adicione ${COOKIE_BUILD_SERVER_IP} com a porta ${COOKIE_BUILD_BEDROCK_PORT}, entre no Cookie Build e escolha ${name} no lobby.`,
    badge: "Disponível · Grátis",
    imageAlt: (name: string) => `Mapa Minecraft de ${name} no Cookie Build`,
  },
} as const;

export function localizedGameLandings(locale: SiteLocaleCode): GameLanding[] {
  if (locale === "en") return gameLandings.map((game) => ({ ...game }));
  const template = localeTemplates[locale];
  return gameLandings.map((game) => {
    const seed = LOCALIZED_SEEDS[locale][game.slug];
    if (!seed)
      throw new Error(
        `Missing ${locale} game landing translation for ${game.slug}`,
      );
    return {
      ...game,
      path: localizedSitePath(game.path, locale),
      badgeLabel: template.badge,
      heroImageAlt: template.imageAlt(game.name),
      heroImageCaption: game.heroImage
        ? template.imageAlt(game.name)
        : undefined,
      cardDescription: seed.cardDescription,
      seoTitle: seed.headline ?? template.seoTitle(game.name),
      metaDescription: seed.searchIntro
        ? `${seed.searchIntro} ${COOKIE_BUILD_SERVER_IP} · Bedrock ${COOKIE_BUILD_BEDROCK_PORT}.`
        : template.meta(game.name),
      h1: seed.headline ?? template.h1(game.name),
      heroIntro: seed.heroIntro,
      joinHeading: template.joinHeading(game.name),
      joinIntro: seed.joinIntro,
      gameplayEyebrow: seed.gameplayEyebrow,
      gameplayHeading: seed.gameplayHeading,
      steps: seed.steps,
      highlightHeading: seed.highlightHeading,
      highlightBody: seed.highlightBody,
      socialDescription: seed.cardDescription,
      faqs: [
        {
          question: template.joinQuestion(game.name),
          answer: template.joinAnswer(game.name),
        },
        ...seed.faqs,
      ],
    };
  });
}

export function localizedGameLandingBySlug(
  locale: SiteLocaleCode,
  slug: string,
): GameLanding {
  const landing = localizedGameLandings(locale).find(
    (game) => game.slug === slug,
  );
  if (!landing) throw new Error(`Unknown game landing: ${slug}`);
  return landing;
}
