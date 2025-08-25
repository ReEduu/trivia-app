"use client";
import React, { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Play,
  Settings,
  Users,
  Trophy,
  Brain,
  Swords,
  Dice5,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Pause,
  Star,
  Crown,
  Zap,
  Target,
  Clock,
  CheckCircle,
  XCircle,
  Home,
  Sparkles
} from "lucide-react";

// ==== Tipos y constantes ====
const SERIES = ["The Bear", "The Last of Us", "House of the Dragon"] as const;
type Serie = typeof SERIES[number];
type Difficulty = "Fácil" | "Media" | "Difícil";
const DIFF_POINTS: Record<Difficulty, number> = { "Fácil": 1, "Media": 2, "Difícil": 3 };
const DIFF_COLORS: Record<Difficulty, string> = {
  "Fácil": "bg-emerald-500",
  "Media": "bg-amber-500",
  "Difícil": "bg-rose-500",
};
const DEBATE_WIN_POINTS = 5;

interface TriviaQ {
  id: string;
  serie: Serie;
  difficulty: Difficulty;
  q: string;
  a: string;
}
interface DebatePrompt {
  id: string;
  serie: Serie | "Mixto";
  text: string;
}

type Player = "A" | "B";
type ScreenType = "home" | "config" | "game" | "trivia-select" | "trivia-question" | "debate-select" | "debate-question" | "scores" | "winner";

// Banco de datos (igual que antes)
const TRIVIA: TriviaQ[] = [
  // THE BEAR — Fácil
  { id: "tb-f-1", serie: "The Bear", difficulty: "Fácil", q: "¿Cómo se llamaba el local original antes de la renovación?", a: "The Original Beef of Chicagoland" },
  { id: "tb-f-2", serie: "The Bear", difficulty: "Fácil", q: "Ciudad donde ocurre la serie.", a: "Chicago" },
  { id: "tb-f-3", serie: "The Bear", difficulty: "Fácil", q: "Respuesta típica de brigada que se repite constantemente.", a: "Yes, Chef!" },
  { id: "tb-f-4", serie: "The Bear", difficulty: "Fácil", q: "Sydney es principalmente…", a: "Sous-chef / socia creativa de Carmy" },
  // THE BEAR — Media
  { id: "tb-m-1", serie: "The Bear", difficulty: "Media", q: "Relación de Richie con Carmy y el local.", a: "Amigo/familiar cercano que trabaja en el restaurante" },
  { id: "tb-m-2", serie: "The Bear", difficulty: "Media", q: "Nombre del restaurante tras la renovación.", a: "The Bear" },
  { id: "tb-m-3", serie: "The Bear", difficulty: "Media", q: "El plato casero que conecta a la familia Berzatto y se convierte en símbolo del vínculo.", a: "La salsa/espagueti de tomate (la receta de Mikey)" },
  { id: "tb-m-4", serie: "The Bear", difficulty: "Media", q: "¿Qué representa la frase 'Mise en place' en la serie?", a: "Orden mental y físico; tener todo listo para ejecutar" },
  // THE BEAR — Difícil
  { id: "tb-d-1", serie: "The Bear", difficulty: "Difícil", q: "¿Por qué se sugiere que Carmy lucha con el liderazgo, pese a su talento en alta cocina?", a: "Perfeccionismo y trauma; dificultad para comunicar y delegar bajo presión" },
  { id: "tb-d-2", serie: "The Bear", difficulty: "Difícil", q: "Menciona una decisión de gestión que mejora la operación del nuevo local.", a: "Estandarizar estaciones, prelistas, roles claros, control de tickets, límites de aforo, etc." },
  { id: "tb-d-3", serie: "The Bear", difficulty: "Difícil", q: "¿Qué arco de personaje tiene la transformación más notoria y por qué?", a: "Richie: encuentra propósito, disciplina y hospitalidad reales" },
  { id: "tb-d-4", serie: "The Bear", difficulty: "Difícil", q: "Una canción o motivo musical que haya marcado una escena y por qué funciona.", a: "Defendible: p. ej., una elección de montaje clave que refuerza emoción/ritmo" },
  // THE LAST OF US — Fácil
  { id: "tlou-f-1", serie: "The Last of Us", difficulty: "Fácil", q: "El agente de infección es un…", a: "Hongo (Cordyceps)" },
  { id: "tlou-f-2", serie: "The Last of Us", difficulty: "Fácil", q: "Apodo de los infectados que chasquean.", a: "Clickers" },
  { id: "tlou-f-3", serie: "The Last of Us", difficulty: "Fácil", q: "Nombre del grupo rebelde.", a: "Fireflies (Luciérnagas)" },
  { id: "tlou-f-4", serie: "The Last of Us", difficulty: "Fácil", q: "Dúo protagonista principal.", a: "Joel y Ellie" },
  // TLOU — Media
  { id: "tlou-m-1", serie: "The Last of Us", difficulty: "Media", q: "Nombre de la pareja que protagoniza un episodio emotivo fuera de la ruta principal.", a: "Bill y Frank" },
  { id: "tlou-m-2", serie: "The Last of Us", difficulty: "Media", q: "Ciudad donde se centra el arco de Henry y Sam (en la serie).", a: "Kansas City" },
  { id: "tlou-m-3", serie: "The Last of Us", difficulty: "Media", q: "Organización estatal que controla zonas de cuarentena.", a: "FEDRA" },
  { id: "tlou-m-4", serie: "The Last of Us", difficulty: "Media", q: "¿Qué particularidad vuelve crucial a Ellie?", a: "Inmunidad a la infección" },
  // TLOU — Difícil
  { id: "tlou-d-1", serie: "The Last of Us", difficulty: "Difícil", q: "¿Qué dilema ético central define las acciones de Joel en el hospital?", a: "Salvar a Ellie vs. potencial cura; sacrifica 'el bien mayor' por el vínculo personal" },
  { id: "tlou-d-2", serie: "The Last of Us", difficulty: "Difícil", q: "Argumenta si las Luciérnagas tenían o no un plan realista para una cura.", a: "Cuestionable: riesgos experimentales, falta de consentimiento, incertidumbre científica" },
  { id: "tlou-d-3", serie: "The Last of Us", difficulty: "Difícil", q: "Señala una escena donde el diseño sonoro sea clave para el suspenso y por qué.", a: "Encuentros a oscuras con clickers; el 'chasquido' guía la tensión" },
  { id: "tlou-d-4", serie: "The Last of Us", difficulty: "Difícil", q: "¿Qué aprendizaje moral te deja la relación Joel–Ellie al final de la temporada?", a: "Amor posesivo vs. protección; costo de las mentiras" },
  // HOUSE OF THE DRAGON — Fácil
  { id: "hotd-f-1", serie: "House of the Dragon", difficulty: "Fácil", q: "Casa protagonista de la serie.", a: "Targaryen" },
  { id: "hotd-f-2", serie: "House of the Dragon", difficulty: "Fácil", q: "Nombre de la guerra civil central.", a: "La Danza de los Dragones" },
  { id: "hotd-f-3", serie: "House of the Dragon", difficulty: "Fácil", q: "'Verdes' vs 'Negros' remite a…", a: "Facciones rivales por la sucesión" },
  { id: "hotd-f-4", serie: "House of the Dragon", difficulty: "Fácil", q: "Padre de Rhaenyra.", a: "Rey Viserys I" },
  // HOTD — Media
  { id: "hotd-m-1", serie: "House of the Dragon", difficulty: "Media", q: "Vínculo entre Rhaenyra y Daemon antes del matrimonio.", a: "Tío y sobrina" },
  { id: "hotd-m-2", serie: "House of the Dragon", difficulty: "Media", q: "¿Qué profecía/legado comparte Aegon el Conquistador con los reyes Targaryen?", a: "El sueño de la 'Canción de Hielo y Fuego'" },
  { id: "hotd-m-3", serie: "House of the Dragon", difficulty: "Media", q: "¿Qué evento tras la muerte de Viserys detona abiertamente el conflicto?", a: "La coronación de Aegon II y la usurpación percibida" },
  { id: "hotd-m-4", serie: "House of the Dragon", difficulty: "Media", q: "¿Quién monta a Vhagar tras la muerte de Laena Velaryon?", a: "Aemond Targaryen" },
  // HOTD — Difícil
  { id: "hotd-d-1", serie: "House of the Dragon", difficulty: "Difícil", q: "¿Era evitable la 'Danza'? Da una condición concreta que la habría prevenido.", a: "Reconocimiento firme del heredero y reglas sucesorias claras; evitar maniobras del Consejo" },
  { id: "hotd-d-2", serie: "House of the Dragon", difficulty: "Difícil", q: "Analiza la escena en Bastión de Tormentas (Storm's End): ¿accidente trágico o agresión implícita?", a: "Lecturas: pérdida de control de Vhagar vs. intimidación que se sale de las manos" },
  { id: "hotd-d-3", serie: "House of the Dragon", difficulty: "Difícil", q: "¿Qué defecto de liderazgo comparten varios Targaryen en la serie?", a: "Orgullo y miopía política; decisiones impulsivas" },
  { id: "hotd-d-4", serie: "House of the Dragon", difficulty: "Difícil", q: "Un ejemplo en el que la música o el silencio potencien la tensión política.", a: "Velorios/consejos con silencios; coronaciones con tensión contenida" },
];

const DEBATE: DebatePrompt[] = [
  { id: "tb-d-1", serie: "The Bear", text: "¿Es Carmy un buen jefe o simplemente reproduce los patrones tóxicos que vivió en cocinas de alta gama?" },
  { id: "tb-d-2", serie: "The Bear", text: "¿Sydney debería haber aceptado ser socia o buscar su propio camino culinario?" },
  { id: "tb-d-3", serie: "The Bear", text: "¿La transformación de Richie es creíble o demasiado idealizada?" },
  { id: "tlou-d-1", serie: "The Last of Us", text: "¿Joel hizo lo correcto al salvar a Ellie en lugar de permitir que desarrollaran la cura?" },
  { id: "tlou-d-2", serie: "The Last of Us", text: "¿Las Luciérnagas son realmente los 'buenos' de la historia?" },
  { id: "tlou-d-3", serie: "The Last of Us", text: "¿La mentira de Joel a Ellie está justificada o es una traición?" },
  { id: "hotd-d-1", serie: "House of the Dragon", text: "¿Rhaenyra tiene derecho legítimo al trono o Aegon II es el heredero natural?" },
  { id: "hotd-d-2", serie: "House of the Dragon", text: "¿Daemon es un personaje romántico o simplemente un psicópata carismático?" },
  { id: "hotd-d-3", serie: "House of the Dragon", text: "¿Los dragones son una fuerza de estabilidad o de destrucción en Westeros?" },
  { id: "mix-d-1", serie: "Mixto", text: "¿Cuál de las tres series tiene mejor desarrollo de personajes femeninos?" },
  { id: "mix-d-2", serie: "Mixto", text: "¿Qué serie maneja mejor los temas de trauma y sanación?" },
  { id: "mix-d-3", serie: "Mixto", text: "¿Cuál tiene el worldbuilding más convincente y detallado?" },
];

// Helpers
const randFrom = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

// ========= Layout responsive reutilizable =========
const Screen: React.FC<{
  bg?: string; // clases de fondo por pantalla
  children: React.ReactNode;
}> = ({ bg = "bg-gradient-to-b from-slate-50 to-slate-100", children }) => (
  <div className={`min-h-dvh ${bg}`}>
    <div
      className={`
        mx-auto w-full
        px-4 sm:px-6 lg:px-8
        py-4 sm:py-6
        max-w-md sm:max-w-lg md:max-w-2xl
      `}
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="min-h-[calc(100dvh-2rem)] sm:min-h-0">
        {children}
      </div>
    </div>
  </div>
);

export default function TriviaDebateApp() {
  // Estado principal
  const [screen, setScreen] = useState<ScreenType>("home");
  const [p1, setP1] = useState("Jugador 1");
  const [p2, setP2] = useState("Jugador 2");
  const [score, setScore] = useState({ A: 0, B: 0 });
  const [goal, setGoal] = useState(15);
  const [currentTurn, setCurrentTurn] = useState<Player>("A");
  const [turnCount, setTurnCount] = useState(0);

  // Configuración
  const [serieFilter, setSerieFilter] = useState<Serie | "Mixto">("Mixto");
  const [timerDuration, setTimerDuration] = useState(60);
  const [timerOnTrivia, setTimerOnTrivia] = useState(true);
  const [timerOnDebate, setTimerOnDebate] = useState(false);

  // Estado del juego
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [usedDebateIds, setUsedDebateIds] = useState<string[]>([]);
  const [currentQ, setCurrentQ] = useState<TriviaQ | null>(null);
  const [currentDebate, setCurrentDebate] = useState<DebatePrompt | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [shouldDefendUnpopular, setShouldDefendUnpopular] = useState(false);

  // Timer
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeoutExpired, setTimeoutExpired] = useState(false);

  // Animaciones
  const [isAnimating, setIsAnimating] = useState(false);

  // Efectos
  useEffect(() => {
    if (!timerRunning || timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0) {
        setTimerRunning(false);
        if (screen === "trivia-question" && !timeoutExpired) {
          setTimeoutExpired(true);
        }
      }
      return;
    }
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft, screen, timeoutExpired]);

  // Winner check
  const winner = useMemo(() => {
    if (score.A >= goal) return "A";
    if (score.B >= goal) return "B";
    return null;
  }, [score, goal]);

  // Screen navigation with animation
  const navigateToScreen = (newScreen: ScreenType) => {
    setIsAnimating(true);
    setTimeout(() => {
      setScreen(newScreen);
      setIsAnimating(false);
    }, 150);
  };

  // Game logic
  const startGame = () => {
    setScore({ A: 0, B: 0 });
    setUsedIds([]);
    setUsedDebateIds([]);
    setTurnCount(0);
    setCurrentTurn(Math.random() < 0.5 ? "A" : "B");
    navigateToScreen("game");
  };

  const nextTurn = () => {
    setTurnCount(prev => prev + 1);
    setCurrentTurn(prev => prev === "A" ? "B" : "A");
    setCurrentQ(null);
    setCurrentDebate(null);
    setShowAnswer(false);
    setTimeoutExpired(false);
    setShouldDefendUnpopular(false);
    setTimeLeft(null);
    setTimerRunning(false);

    if (winner) {
      navigateToScreen("winner");
    } else {
      navigateToScreen("game");
    }
  };

  const addPoints = (player: Player, pts: number) => {
    setScore(prev => ({
      ...prev,
      [player]: Math.max(0, prev[player] + pts)
    }));
  };

  // Trivia logic
  const selectTriviaQuestion = (difficulty?: Difficulty) => {
    const pool = TRIVIA.filter(q =>
      (serieFilter === "Mixto" || q.serie === serieFilter) &&
      !usedIds.includes(q.id) &&
      (!difficulty || q.difficulty === difficulty)
    );

    if (pool.length === 0) {
      alert("No hay más preguntas disponibles");
      return;
    }

    const selected = randFrom(pool);
    setCurrentQ(selected);
    setUsedIds(prev => [...prev, selected.id]);
    setShowAnswer(false);
    setTimeoutExpired(false);

    if (timerOnTrivia) {
      setTimeLeft(timerDuration);
      setTimerRunning(true);
    }

    navigateToScreen("trivia-question");
  };

  // Debate logic
  const selectDebate = () => {
    const pool = DEBATE.filter(d =>
      (serieFilter === "Mixto" || d.serie === serieFilter || d.serie === "Mixto") &&
      !usedDebateIds.includes(d.id)
    );

    if (pool.length === 0) {
      alert("No hay más debates disponibles");
      return;
    }

    const selected = randFrom(pool);
    setCurrentDebate(selected);
    setUsedDebateIds(prev => [...prev, selected.id]);

    // 30% chance of defending unpopular stance
    setShouldDefendUnpopular(Math.random() < 0.3);

    if (timerOnDebate) {
      setTimeLeft(timerDuration);
      setTimerRunning(true);
    }

    navigateToScreen("debate-question");
  };

  // Available questions stats
  const availableQuestions = useMemo(() => {
    const filtered = TRIVIA.filter(q =>
      (serieFilter === "Mixto" || q.serie === serieFilter) &&
      !usedIds.includes(q.id)
    );
    return {
      total: filtered.length,
      facil: filtered.filter(q => q.difficulty === "Fácil").length,
      media: filtered.filter(q => q.difficulty === "Media").length,
      dificil: filtered.filter(q => q.difficulty === "Difícil").length,
    };
  }, [serieFilter, usedIds]);

  const availableDebates = useMemo(() => {
    return DEBATE.filter(d =>
      (serieFilter === "Mixto" || d.serie === serieFilter || d.serie === "Mixto") &&
      !usedDebateIds.includes(d.id)
    ).length;
  }, [serieFilter, usedDebateIds]);

  // Render screens
  const renderScreen = () => {
    const baseClasses = `transition-all duration-300 ${isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`;

    switch (screen) {
      case "home":
        return (
          <Screen bg="bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
            <div className={`${baseClasses} flex flex-col items-center justify-center text-center min-h-[70dvh]`}>
              <div className="mb-8 motion-safe:animate-bounce">
                <Brain className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-white mx-auto mb-4" />
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2">Trivia & Debates</h1>
                <p className="text-base sm:text-lg md:text-xl text-white/90">Series Edition</p>
              </div>

              <div className="space-y-4 w-full max-w-sm">
                <Button
                  onClick={() => navigateToScreen("config")}
                  className="w-full h-12 sm:h-14 md:h-16 text-base sm:text-lg bg-white text-purple-600 hover:bg-gray-100 shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                  Iniciar Juego
                </Button>

                <div className="grid grid-cols-3 gap-2 pt-2 sm:pt-4">
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
                    <Dice5 className="w-6 h-6 text-white mx-auto mb-1" />
                    <p className="text-xs sm:text-sm text-white font-medium">Trivia</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
                    <Swords className="w-6 h-6 text-white mx-auto mb-1" />
                    <p className="text-xs sm:text-sm text-white font-medium">Debates</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
                    <Trophy className="w-6 h-6 text-white mx-auto mb-1" />
                    <p className="text-xs sm:text-sm text-white font-medium">Puntos</p>
                  </div>
                </div>
              </div>
            </div>
          </Screen>
        );

      case "config":
        return (
          <Screen>
            <div className={`${baseClasses}`}>
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                <Button variant="ghost" onClick={() => navigateToScreen("home")} className="px-2 sm:px-3">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Configuración</h2>
                <div />
              </div>

              <div className="space-y-6 sm:space-y-8">
                <Card className="shadow-md sm:shadow-lg border-0">
                  <CardHeader className="p-4 sm:p-6">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <Users className="w-5 h-5" />
                      Jugadores
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Jugador 1</label>
                      <Input
                        value={p1}
                        onChange={(e) => setP1(e.target.value)}
                        className="mt-1 h-11 sm:h-12 text-base"
                        placeholder="Nombre del jugador 1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Jugador 2</label>
                      <Input
                        value={p2}
                        onChange={(e) => setP2(e.target.value)}
                        className="mt-1 h-11 sm:h-12 text-base"
                        placeholder="Nombre del jugador 2"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-md sm:shadow-lg border-0">
                  <CardHeader className="p-4 sm:p-6">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <Settings className="w-5 h-5" />
                      Opciones de Juego
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 space-y-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 sm:mb-3 block">Serie Activa</label>
                      <Tabs value={serieFilter} onValueChange={(v) => setSerieFilter(v as Serie | "Mixto")}>
                        <TabsList className="flex flex-wrap gap-2 w-full min-h-0 p-1">
                          <TabsTrigger value="Mixto" className="text-xs sm:text-sm px-3 py-2">Todas</TabsTrigger>
                          <TabsTrigger value="The Bear" className="text-xs sm:text-sm px-3 py-2">The Bear</TabsTrigger>
                          <TabsTrigger value="The Last of Us" className="text-xs sm:text-sm px-3 py-2">The Last of Us</TabsTrigger>
                          <TabsTrigger value="House of the Dragon" className="text-xs sm:text-sm px-3 py-2">House of Dragon</TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700">Meta de Puntos</label>
                      <div className="flex items-center gap-2 sm:gap-3 mt-2">
                        <Button
                          variant={goal === 10 ? "default" : "outline"}
                          onClick={() => setGoal(10)}
                          className="flex-1 h-11 sm:h-12"
                        >
                          10 pts
                        </Button>
                        <Button
                          variant={goal === 15 ? "default" : "outline"}
                          onClick={() => setGoal(15)}
                          className="flex-1 h-11 sm:h-12"
                        >
                          15 pts
                        </Button>
                        <Button
                          variant={goal === 20 ? "default" : "outline"}
                          onClick={() => setGoal(20)}
                          className="flex-1 h-11 sm:h-12"
                        >
                          20 pts
                        </Button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 sm:mb-3 block">Timer (segundos)</label>
                      <div className="flex gap-2 sm:gap-3">
                        <Button
                          variant={timerDuration === 30 ? "default" : "outline"}
                          onClick={() => setTimerDuration(30)}
                          className="flex-1 h-11 sm:h-12"
                        >
                          30s
                        </Button>
                        <Button
                          variant={timerDuration === 60 ? "default" : "outline"}
                          onClick={() => setTimerDuration(60)}
                          className="flex-1 h-11 sm:h-12"
                        >
                          60s
                        </Button>
                        <Button
                          variant={timerDuration === 90 ? "default" : "outline"}
                          onClick={() => setTimerDuration(90)}
                          className="flex-1 h-11 sm:h-12"
                        >
                          90s
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Timer en Trivia</span>
                        <Switch checked={timerOnTrivia} onCheckedChange={setTimerOnTrivia} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Timer en Debate</span>
                        <Switch checked={timerOnDebate} onCheckedChange={setTimerOnDebate} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Button
                  onClick={startGame}
                  className="w-full h-12 sm:h-14 md:h-16 text-base sm:text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                  ¡Empezar a Jugar!
                </Button>
              </div>
            </div>
          </Screen>
        );

      case "game":
        return (
          <Screen>
            <div className={`${baseClasses}`}>
              {/* Header con turno actual */}
              <div className="mb-6 sm:mb-8">
                <div className="text-center mb-4 sm:mb-6">
                  <div className={`inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-white font-bold text-base sm:text-lg ${
                    currentTurn === "A" ? "bg-gradient-to-r from-blue-500 to-blue-600" : "bg-gradient-to-r from-purple-500 to-purple-600"
                  }`}>
                    <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
                    Turno de {currentTurn === "A" ? p1 : p2}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-500 mt-2">Turno #{turnCount + 1}</p>
                </div>

                {/* Score display */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 sm:mb-6">
                  <div className="bg-white rounded-xl p-4 sm:p-5 text-center shadow-md sm:shadow-lg">
                    <p className="text-sm font-medium text-gray-600 break-words">{p1}</p>
                    <p className="text-3xl sm:text-4xl font-bold text-blue-500">{score.A}</p>
                    <Progress value={(score.A / goal) * 100} className="mt-2 h-2" />
                  </div>
                  <div className="bg-white rounded-xl p-4 sm:p-5 text-center shadow-md sm:shadow-lg">
                    <p className="text-sm font-medium text-gray-600 break-words">{p2}</p>
                    <p className="text-3xl sm:text-4xl font-bold text-purple-500">{score.B}</p>
                    <Progress value={(score.B / goal) * 100} className="mt-2 h-2" />
                  </div>
                </div>
              </div>

              {/* Mode selection */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-lg sm:text-xl font-bold text-center text-gray-800">¿Qué quieres jugar?</h3>

                <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
                  <Button
                    onClick={() => navigateToScreen("trivia-select")}
                    className="w-full h-12 sm:h-14 md:h-16 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                  >
                    <div className="flex items-center justify-center gap-3 sm:gap-4">
                      <Dice5 className="w-6 h-6 sm:w-8 sm:h-8" />
                      <div className="text-left">
                        <p className="text-base sm:text-lg font-bold text-white">Trivia</p>
                        <p className="text-xs sm:text-sm text-white/90">Preguntas de las series</p>
                      </div>
                    </div>
                  </Button>

                  <Button
                    onClick={() => navigateToScreen("debate-select")}
                    className="w-full h-12 sm:h-14 md:h-16 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                  >
                    <div className="flex items-center justify-center gap-3 sm:gap-4">
                      <Swords className="w-6 h-6 sm:w-8 sm:h-8" />
                      <div className="text-left">
                        <p className="text-base sm:text-lg font-bold text-white">Debate</p>
                        <p className="text-xs sm:text-sm text-white/90">Discute temas polémicos</p>
                      </div>
                    </div>
                  </Button>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-6 sm:mt-8 bg-white rounded-xl p-4 sm:p-5 shadow-md sm:shadow-lg">
                <h4 className="font-semibold text-gray-800 mb-3">Estadísticas</h4>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-emerald-500">{availableQuestions.total}</p>
                    <p className="text-xs sm:text-sm text-gray-600">Preguntas restantes</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-500">{availableDebates}</p>
                    <p className="text-xs sm:text-sm text-gray-600">Debates restantes</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex flex-col sm:flex-row sm:justify-between gap-2 sm:gap-0 mt-6 sm:mt-8">
                <Button variant="ghost" onClick={() => navigateToScreen("scores")} className="text-gray-700 hover:text-gray-900 hover:bg-gray-100">
                  <Target className="w-5 h-5 mr-2" />
                  Ver Puntuaciones
                </Button>
                <Button variant="ghost" onClick={() => navigateToScreen("home")} className="text-gray-700 hover:text-gray-900 hover:bg-gray-100">
                  <Home className="w-5 h-5 mr-2" />
                  Inicio
                </Button>
              </div>
            </div>
          </Screen>
        );

      case "trivia-select":
        return (
          <Screen bg="bg-gradient-to-b from-emerald-50 to-teal-50">
            <div className={`${baseClasses}`}>
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                <Button variant="ghost" onClick={() => navigateToScreen("game")} className="px-2 sm:px-3">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Seleccionar Trivia</h2>
                <div />
              </div>

              {/* Current player indicator */}
              <div className={`text-center mb-6 sm:mb-8 px-4 py-3 rounded-xl text-white font-semibold ${
                currentTurn === "A" ? "bg-gradient-to-r from-blue-500 to-blue-600" : "bg-gradient-to-r from-purple-500 to-purple-600"
              }`}>
                Es el turno de {currentTurn === "A" ? p1 : p2}
              </div>

              {/* Available questions stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-8">
                <div className="bg-white rounded-lg p-3 text-center shadow">
                  <p className="text-2xl font-bold text-emerald-500">{availableQuestions.facil}</p>
                  <p className="text-[11px] sm:text-xs text-gray-600">Fácil</p>
                </div>
                <div className="bg-white rounded-lg p-3 text-center shadow">
                  <p className="text-2xl font-bold text-amber-500">{availableQuestions.media}</p>
                  <p className="text-[11px] sm:text-xs text-gray-600">Media</p>
                </div>
                <div className="bg-white rounded-lg p-3 text-center shadow">
                  <p className="text-2xl font-bold text-rose-500">{availableQuestions.dificil}</p>
                  <p className="text-[11px] sm:text-xs text-gray-600">Difícil</p>
                </div>
              </div>

              {/* Difficulty selection */}
              <div className="space-y-3 sm:space-y-4">
                <Button
                  onClick={() => selectTriviaQuestion("Fácil")}
                  disabled={availableQuestions.facil === 0}
                  className="w-full h-12 sm:h-14 md:h-16 bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
                >
                  <div className="flex items-center justify-between w-full px-2 sm:px-4">
                    <span className="text-base sm:text-lg font-bold">Pregunta Fácil</span>
                    <Badge className="bg-white text-emerald-600">+1 punto</Badge>
                  </div>
                </Button>

                <Button
                  onClick={() => selectTriviaQuestion("Media")}
                  disabled={availableQuestions.media === 0}
                  className="w-full h-12 sm:h-14 md:h-16 bg-amber-500 hover:bg-amber-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
                >
                  <div className="flex items-center justify-between w-full px-2 sm:px-4">
                    <span className="text-base sm:text-lg font-bold">Pregunta Media</span>
                    <Badge className="bg-white text-amber-600">+2 puntos</Badge>
                  </div>
                </Button>

                <Button
                  onClick={() => selectTriviaQuestion("Difícil")}
                  disabled={availableQuestions.dificil === 0}
                  className="w-full h-12 sm:h-14 md:h-16 bg-rose-500 hover:bg-rose-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
                >
                  <div className="flex items-center justify-between w-full px-2 sm:px-4">
                    <span className="text-base sm:text-lg font-bold">Pregunta Difícil</span>
                    <Badge className="bg-white text-rose-600">+3 puntos</Badge>
                  </div>
                </Button>

                <Button
                  onClick={() => selectTriviaQuestion()}
                  disabled={availableQuestions.total === 0}
                  className="w-full h-12 sm:h-14 md:h-16 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <Dice5 className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                  <span className="text-base sm:text-lg font-bold text-white">¡Sorpresa!</span>
                </Button>
              </div>

              {availableQuestions.total === 0 && (
                <Alert className="mt-4">
                  <AlertDescription>
                    No hay más preguntas disponibles con la configuración actual.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </Screen>
        );

      case "trivia-question":
        return (
          <Screen bg="bg-gradient-to-b from-emerald-50 to-teal-50">
            <div className={`${baseClasses} max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain`}>
              {currentQ && (
                <>
                  {/* Timer */}
                  {timeLeft !== null && (
                    <div className="mb-4 sm:mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs sm:text-sm font-medium text-gray-600">Tiempo restante</span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTimerRunning(!timerRunning)}
                            className="h-9"
                          >
                            {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setTimeLeft(timerDuration);
                              setTimerRunning(true);
                              setTimeoutExpired(false);
                            }}
                            className="h-9"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className={`text-center p-3 sm:p-4 rounded-xl ${timeLeft <= 10 ? 'bg-red-100 text-red-600' : 'bg-white'}`}>
                        <Clock className={`w-7 h-7 sm:w-8 sm:h-8 mx-auto mb-1 sm:mb-2 ${timeLeft <= 10 ? 'text-red-500' : 'text-gray-400'}`} />
                        <p className={`text-2xl sm:text-3xl md:text-4xl font-bold ${timeLeft <= 10 ? 'text-red-600' : 'text-gray-700'}`}>
                          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                        </p>
                        {timeoutExpired && (
                          <Badge variant="destructive" className="mt-2">¡Tiempo agotado!</Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Question info */}
                  <div className="mb-4 sm:mb-6 flex flex-wrap gap-2 justify-center">
                    <Badge className={`${DIFF_COLORS[currentQ.difficulty]} text-white`}>
                      {currentQ.difficulty}
                    </Badge>
                    <Badge variant="outline">{currentQ.serie}</Badge>
                    <Badge variant="outline">+{DIFF_POINTS[currentQ.difficulty]} puntos</Badge>
                  </div>

                  {/* Question */}
                  <Card className="mb-6 sm:mb-8 shadow-md sm:shadow-lg border-0">
                    <CardContent className="p-4 sm:p-6">
                      <h3 className="text-base sm:text-lg md:text-xl font-semibold mb-3 sm:mb-4 leading-relaxed break-words">
                        {currentQ.q}
                      </h3>

                      {showAnswer && (
                        <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                          <p className="text-xs sm:text-sm font-medium text-emerald-800 mb-2">Respuesta:</p>
                          <p className="text-sm sm:text-base text-emerald-900 break-words">{currentQ.a}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Controls */}
                  <div className="space-y-3 sm:space-y-4">
                    <Button
                      onClick={() => setShowAnswer(!showAnswer)}
                      variant="outline"
                      className="w-full h-11 sm:h-12"
                    >
                      {showAnswer ? "Ocultar" : "Mostrar"} Respuesta
                    </Button>

                    {!timeoutExpired ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Button
                          onClick={() => {
                            addPoints(currentTurn, DIFF_POINTS[currentQ.difficulty]);
                            setTimeout(() => navigateToScreen("scores"), 400);
                          }}
                          className={`h-12 sm:h-14 text-white ${
                            currentTurn === "A" ? "bg-blue-500 hover:bg-blue-600" : "bg-purple-500 hover:bg-purple-600"
                          }`}
                        >
                          <CheckCircle className="w-5 h-5 mr-2" />
                          ¡Correcto!
                        </Button>
                        <Button
                          onClick={() => {
                            setTimeoutExpired(true);
                            setTimerRunning(false);
                          }}
                          variant="outline"
                          className="h-12 sm:h-14"
                        >
                          <XCircle className="w-5 h-5 mr-2" />
                          No la sabe
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2 sm:space-y-3">
                        <p className="text-center text-xs sm:text-sm font-medium text-gray-600">
                          Oportunidad de robo para {currentTurn === "A" ? p2 : p1}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Button
                            onClick={() => {
                              addPoints(currentTurn === "A" ? "B" : "A", DIFF_POINTS[currentQ.difficulty]);
                              setTimeout(() => navigateToScreen("scores"), 400);
                            }}
                            className="h-12 sm:h-14 bg-emerald-500 hover:bg-emerald-600 text-white"
                          >
                            <CheckCircle className="w-5 h-5 mr-2" />
                            Robo exitoso
                          </Button>
                          <Button
                            onClick={() => {
                              addPoints(currentTurn === "A" ? "B" : "A", -DIFF_POINTS[currentQ.difficulty]);
                              setTimeout(() => navigateToScreen("scores"), 400);
                            }}
                            className="h-12 sm:h-14 bg-rose-500 hover:bg-rose-600 text-white"
                          >
                            <XCircle className="w-5 h-5 mr-2" />
                            Robo fallido
                          </Button>
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={() => navigateToScreen("scores")}
                      variant="ghost"
                      className="w-full h-11 sm:h-12 mt-2"
                    >
                      Saltar a puntuaciones
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Screen>
        );

      case "debate-select":
        return (
          <Screen bg="bg-gradient-to-b from-orange-50 to-red-50">
            <div className={`${baseClasses}`}>
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                <Button variant="ghost" onClick={() => navigateToScreen("game")} className="px-2 sm:px-3">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Seleccionar Debate</h2>
                <div />
              </div>

              {/* Current player indicator */}
              <div className={`text-center mb-6 sm:mb-8 px-4 py-3 rounded-xl text-white font-semibold ${
                currentTurn === "A" ? "bg-gradient-to-r from-blue-500 to-blue-600" : "bg-gradient-to-r from-purple-500 to-purple-600"
              }`}>
                Es el turno de {currentTurn === "A" ? p1 : p2}
              </div>

              {/* Debate stats */}
              <Card className="mb-6 sm:mb-8 shadow-md sm:shadow-lg border-0">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Swords className="w-10 h-10 sm:w-12 sm:h-12 text-orange-500 mx-auto mb-3 sm:mb-4" />
                  <p className="text-2xl sm:text-3xl font-bold text-orange-600 mb-1 sm:mb-2">{availableDebates}</p>
                  <p className="text-sm text-gray-600">Debates disponibles</p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-2">Ganar = +{DEBATE_WIN_POINTS} puntos</p>
                </CardContent>
              </Card>

              {/* Start debate button */}
              <Button
                onClick={selectDebate}
                disabled={availableDebates === 0}
                className="w-full h-12 sm:h-14 md:h-16 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <Brain className="w-6 h-6 sm:w-8 sm:h-8" />
                  <div className="text-left">
                    <p className="text-base sm:text-xl font-bold text-white">Iniciar Debate</p>
                    <p className="text-xs sm:text-sm text-white/90">Tema aleatorio</p>
                  </div>
                </div>
              </Button>

              {availableDebates === 0 && (
                <Alert className="mt-4">
                  <AlertDescription>
                    No hay más debates disponibles con la configuración actual.
                  </AlertDescription>
                </Alert>
              )}

              <div className="mt-6 sm:mt-8 p-4 sm:p-5 bg-white rounded-xl shadow">
                <h4 className="font-semibold text-gray-800 mb-2">¿Cómo funcionan los debates?</h4>
                <ul className="text-xs sm:text-sm text-gray-600 space-y-1">
                  <li>• Se presenta un tema polémico</li>
                  <li>• Argumenta tu posición</li>
                  <li>• El otro jugador decide el ganador</li>
                  <li>• Ganar = +{DEBATE_WIN_POINTS} puntos</li>
                </ul>
              </div>
            </div>
          </Screen>
        );

      case "debate-question":
        return (
          <Screen bg="bg-gradient-to-b from-orange-50 to-red-50">
            <div className={`${baseClasses} max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain`}>
              {currentDebate && (
                <>
                  {/* Timer if enabled */}
                  {timeLeft !== null && (
                    <div className="mb-4 sm:mb-6">
                      <div className="text-center p-3 sm:p-4 bg-white rounded-xl shadow">
                        <Clock className="w-7 h-7 sm:w-8 sm:h-8 text-orange-500 mx-auto mb-1 sm:mb-2" />
                        <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-700">
                          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Debate info */}
                  <div className="mb-4 sm:mb-6 text-center">
                    <Badge className="bg-orange-500 text-white mb-2">{currentDebate.serie}</Badge>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {currentTurn === "A" ? p1 : p2} debe argumentar
                    </p>
                  </div>

                  {/* Debate topic */}
                  <Card className="mb-6 sm:mb-8 shadow-md sm:shadow-lg border-0">
                    <CardContent className="p-4 sm:p-6">
                      <div className="text-center mb-3 sm:mb-4">
                        <Star className="w-7 h-7 sm:w-8 sm:h-8 text-orange-500 mx-auto" />
                      </div>
                      <h3 className="text-base sm:text-lg md:text-xl font-semibold leading-relaxed text-center break-words">
                        {currentDebate.text}
                      </h3>
                    </CardContent>
                  </Card>

                  {/* Instructions */}
                  <Alert className="mb-6 sm:mb-8">
                    <AlertDescription className="text-center text-sm">
                      <strong>{currentTurn === "A" ? p1 : p2}</strong> presenta tu argumento.
                      <br />
                      <strong>{currentTurn === "A" ? p2 : p1}</strong> decidirá el resultado.
                    </AlertDescription>
                  </Alert>

                  {/* Special challenge */}
                  {shouldDefendUnpopular && (
                    <Alert className="mb-4 sm:mb-6 bg-gradient-to-r from-purple-100 to-pink-100 border-purple-300">
                      <div className="flex items-center justify-center gap-2">
                        <Zap className="w-5 h-5 text-purple-600" />
                        <AlertDescription className="text-center font-bold text-purple-800">
                          🎭 ¡DEFIENDE LA POSTURA IMPOPULAR!
                          <span className="block text-xs sm:text-sm font-normal">
                            Argumenta desde el punto de vista menos común o controvertido
                          </span>
                        </AlertDescription>
                      </div>
                    </Alert>
                  )}

                  {/* Results */}
                  <div className="space-y-2 sm:space-y-3">
                    <p className="text-center font-medium text-gray-700 text-sm sm:text-base">¿Quién ganó el debate?</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Button
                        onClick={() => {
                          addPoints(currentTurn, DEBATE_WIN_POINTS);
                          setTimeout(() => navigateToScreen("scores"), 400);
                        }}
                        className={`w-full h-12 sm:h-14 text-white ${
                          currentTurn === "A" ? "bg-blue-500 hover:bg-blue-600" : "bg-purple-500 hover:bg-purple-600"
                        }`}
                      >
                        <Trophy className="w-5 h-5 mr-2" />
                        Ganó {currentTurn === "A" ? p1 : p2}
                      </Button>

                      <Button
                        onClick={() => {
                          addPoints(currentTurn === "A" ? "B" : "A", DEBATE_WIN_POINTS);
                          setTimeout(() => navigateToScreen("scores"), 400);
                        }}
                        className={`w-full h-12 sm:h-14 text-white ${
                          currentTurn === "A" ? "bg-purple-500 hover:bg-purple-600" : "bg-blue-500 hover:bg-blue-600"
                        }`}
                      >
                        <Trophy className="w-5 h-5 mr-2" />
                        Ganó {currentTurn === "A" ? p2 : p1}
                      </Button>
                    </div>

                    <Button
                      onClick={() => navigateToScreen("scores")}
                      variant="outline"
                      className="w-full h-11 sm:h-12"
                    >
                      Empate (0 puntos)
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Screen>
        );

      case "scores":
        return (
          <Screen>
            <div className={`${baseClasses}`}>
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1 sm:mb-2">Puntuaciones</h2>
                <p className="text-xs sm:text-sm text-gray-600">Después del turno #{turnCount + 1}</p>
              </div>

              {/* Score display */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 sm:mb-8">
                <Card className={`shadow-md sm:shadow-lg border-2 ${score.A > score.B ? 'border-blue-300 bg-blue-50' : 'border-gray-200'}`}>
                  <CardContent className="p-4 sm:p-6 text-center">
                    <p className="text-base font-semibold text-gray-800 break-words">{p1}</p>
                    <p className="text-3xl sm:text-4xl font-bold text-blue-500 my-1 sm:my-2">{score.A}</p>
                    <Progress value={(score.A / goal) * 100} className="mb-2" />
                    <p className="text-xs sm:text-sm text-gray-600">{Math.max(goal - score.A, 0)} para ganar</p>
                    {score.A > score.B && <Badge className="mt-2 bg-blue-500">Líder</Badge>}
                  </CardContent>
                </Card>

                <Card className={`shadow-md sm:shadow-lg border-2 ${score.B > score.A ? 'border-purple-300 bg-purple-50' : 'border-gray-200'}`}>
                  <CardContent className="p-4 sm:p-6 text-center">
                    <p className="text-base font-semibold text-gray-800 break-words">{p2}</p>
                    <p className="text-3xl sm:text-4xl font-bold text-purple-500 my-1 sm:my-2">{score.B}</p>
                    <Progress value={(score.B / goal) * 100} className="mb-2" />
                    <p className="text-xs sm:text-sm text-gray-600">{Math.max(goal - score.B, 0)} para ganar</p>
                    {score.B > score.A && <Badge className="mt-2 bg-purple-500">Líder</Badge>}
                  </CardContent>
                </Card>
              </div>

              {/* Game stats */}
              <Card className="mb-6 sm:mb-8 shadow-md sm:shadow-lg">
                <CardContent className="p-4 sm:p-6">
                  <h3 className="font-semibold text-gray-800 mb-3 sm:mb-4">Estadísticas del Juego</h3>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-emerald-500">{usedIds.length}</p>
                      <p className="text-xs sm:text-sm text-gray-600">Preguntas jugadas</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-orange-500">{usedDebateIds.length}</p>
                      <p className="text-xs sm:text-sm text-gray-600">Debates jugados</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Continue game */}
              {!winner ? (
                <Button
                  onClick={nextTurn}
                  className="w-full h-12 sm:h-14 md:h-16 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                  <span className="text-base sm:text-lg font-bold">Continuar Juego</span>
                </Button>
              ) : (
                <Button
                  onClick={() => navigateToScreen("winner")}
                  className="w-full h-12 sm:h-14 md:h-16 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <Trophy className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                  <span className="text-base sm:text-lg font-bold">¡Ver Ganador!</span>
                </Button>
              )}

              <div className="flex justify-center mt-3 sm:mt-4">
                <Button variant="ghost" onClick={() => navigateToScreen("home")} className="text-gray-700 hover:text-gray-900 hover:bg-gray-100">
                  <Home className="w-5 h-5 mr-2" />
                  Volver al Inicio
                </Button>
              </div>
            </div>
          </Screen>
        );

      case "winner": {
        const winnerName = winner === "A" ? p1 : p2;
        return (
          <Screen bg="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500">
            <div className={`${baseClasses} text-center text-white`}>
              <div className="mb-8 motion-safe:animate-bounce">
                <Crown className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto mb-4" />
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2">¡Felicitaciones!</h1>
                <h2 className="text-xl sm:text-2xl font-semibold">{winnerName} es el campeón</h2>
              </div>

              {/* Final scores */}
              <Card className="mb-6 sm:mb-8 bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Puntuación Final</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className={winner === "A" ? "opacity-100" : "opacity-70"}>
                      <p className="text-base font-semibold break-words">{p1}</p>
                      <p className="text-2xl sm:text-3xl font-bold">{score.A}</p>
                      {winner === "A" && <Trophy className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mt-2" />}
                    </div>
                    <div className={winner === "B" ? "opacity-100" : "opacity-70"}>
                      <p className="text-base font-semibold break-words">{p2}</p>
                      <p className="text-2xl sm:text-3xl font-bold">{score.B}</p>
                      {winner === "B" && <Trophy className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mt-2" />}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Game summary */}
              <div className="mb-6 sm:mb-8 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <h4 className="font-semibold mb-2 sm:mb-3">Resumen del Juego</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Turnos jugados</p>
                    <p className="text-2xl font-bold">{turnCount + 1}</p>
                  </div>
                  <div>
                    <p className="font-medium">Preguntas</p>
                    <p className="text-2xl font-bold">{usedIds.length}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3 sm:space-y-4">
                <Button
                  onClick={() => {
                    setScore({ A: 0, B: 0 });
                    setUsedIds([]);
                    setUsedDebateIds([]);
                    setTurnCount(0);
                    setCurrentTurn(Math.random() < 0.5 ? "A" : "B");
                    navigateToScreen("game");
                  }}
                  className="w-full h-12 sm:h-14 bg-white text-orange-600 hover:bg-gray-100 font-semibold shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Jugar de Nuevo
                </Button>

                <Button
                  onClick={() => navigateToScreen("home")}
                  variant="ghost"
                  className="w-full text-white hover:bg-white/20 border border-white/30 hover:border-white/50"
                >
                  <Home className="w-5 h-5 mr-2" />
                  Volver al Inicio
                </Button>
              </div>
            </div>
          </Screen>
        );
      }

      default:
        return (
          <div className="min-h-screen flex items-center justify-center">
            <p>Pantalla no encontrada</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderScreen()}
    </div>
  );
}
