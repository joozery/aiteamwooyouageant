"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { 
  LayoutDashboard, 
  Bot, 
  CheckSquare, 
  Code2, 
  FolderGit2, 
  Coins, 
  Gem, 
  Bell, 
  Send, 
  Plus, 
  Activity, 
  Layers, 
  Server, 
  TrendingUp, 
  DollarSign, 
  Terminal, 
  Sparkles,
  X,
  Play
} from "lucide-react";

// Types
interface Task {
  id: string;
  name: string;
  progress: number;
  status: "In Progress" | "Review" | "Completed";
  agent: string;
  simulationStep?: number;
}

interface Agent {
  name: string;
  role: string;
  status: "Online" | "Idle" | "Offline" | "Working";
  avatarColor: string;
  avatarSeed: number;
  specialty: string;
  posX: string; 
  posY: string;
  task?: string;
}

interface ChatMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  timestamp: string;
  avatarColor: string;
  isUser: boolean;
  isJson?: boolean;
}

interface ActivityItem {
  id: string;
  agent: string;
  action: string;
  target: string;
  time: string;
  type: "react" | "backend" | "art" | "db" | "system";
}

interface SimulationStep {
  step: number;
  agent: string;
  action: string;
  output: string;
  color: string;
  details: string;
}

interface ActiveSimulation {
  taskName: string;
  plan: SimulationStep[];
  currentStepIndex: number;
  isRunning: boolean;
  taskIds: string[];
}

export default function DashboardPage() {
  // Helper to resolve custom agent avatar PNGs
  const getAgentAvatarUrl = (name: string) => {
    if (name.includes("Master")) return "/agents/devops-agent.png";
    if (name.includes("Manager")) return "/agents/pm-agent.png";
    if (name.includes("Database")) return "/agents/database-agent.png";
    if (name.includes("Backend")) return "/agents/backend-agent.png";
    if (name.includes("UI") || name.includes("UX")) return "/agents/uiux-agent.png";
    if (name.includes("Art")) return "/agents/react-agent.png"; // Art Agent -> react-agent.png / 8.png
    if (name.includes("Helper") || name.includes("Support")) return "/agents/qa-agent.png";
    return "/agents/docs-agent.png";
  };

  // Tabs State
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [activeSidebarMenu, setActiveSidebarMenu] = useState("Dashboard");

  // Currency & Simulated stats
  const [gold, setGold] = useState(12458.75);
  const [gems, setGems] = useState(2450);
  const [affiliateEarn, setAffiliateEarn] = useState(67.91);
  const [gridBotROI, setGridBotROI] = useState(-216.63);
  const [gridProfit, setGridProfit] = useState(24.46);
  const [serverPing, setServerPing] = useState(42);
  const [projectProgress, setProjectProgress] = useState(72);

  // Floating windows close toggles
  const [isAffiliateOpen, setIsAffiliateOpen] = useState(true);
  const [isGridBotOpen, setIsGridBotOpen] = useState(false);
  const [isVeTradingOpen, setIsVeTradingOpen] = useState(false);
  const [isAgentsListOpen, setIsAgentsListOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Inspector card for agents
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Forms states
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskAgent, setNewTaskAgent] = useState("AI Manager");

  const [isAddingAgent, setIsAddingAgent] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentSpecialty, setNewAgentSpecialty] = useState("React Agent (Frontend)");

  // Chat Room Input
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Tasks State
  const [tasks, setTasks] = useState<Task[]>([
    { id: "pre-1", name: "สร้างระบบ Combat พื้นฐาน", progress: 95, status: "In Progress", agent: "Backend Agent" },
    { id: "pre-2", name: "ออกแบบ UI Inventory", progress: 60, status: "In Progress", agent: "UI/UX Agent" },
    { id: "pre-3", name: "ปรับสมดุลความดันไอเทมขยะ", progress: 100, status: "Review", agent: "AI Master Agent" },
    { id: "pre-4", name: "ทำดนตรีฉากป่าเบื้องต้น", progress: 100, status: "Completed", agent: "Helper Bot" }
  ]);

  // AI Developer agents
  const [agents, setAgents] = useState<Agent[]>([
    { name: "AI Manager", role: "Manager", status: "Online", avatarColor: "#2563eb", avatarSeed: 2, specialty: "Orchestrator & Assigns", posX: "36%", posY: "38%", task: "วิเคราะห์และแจกงานย่อยจาก Dev Master" },
    { name: "AI Master Agent", role: "AI Master", status: "Online", avatarColor: "#a855f7", avatarSeed: 1, specialty: "Master Coordinator", posX: "50%", posY: "38%", task: "คอยประมวลสูตรความแรงตัวละคร" },
    { name: "Database Agent", role: "Database", status: "Online", avatarColor: "#059669", avatarSeed: 3, specialty: "PostgreSQL & Schema Migration", posX: "64%", posY: "38%", task: "คอยเฝ้าตารางเควสต์และไอเท็ม" },
    { name: "Backend Agent", role: "Backend", status: "Online", avatarColor: "#ea580c", avatarSeed: 4, specialty: "FastAPI & WebSocket Core", posX: "42%", posY: "52%", task: "สร้างกลไกฟังก์ชันและ API" },
    { name: "UI/UX Agent", role: "UI/UX Designer", status: "Online", avatarColor: "#db2777", avatarSeed: 5, specialty: "Next.js & Responsive Layouts", posX: "56%", posY: "52%", task: "ประกอบหน้าจอส่วนติดต่อผู้ใช้" },
    { name: "Art Agent", role: "Artist", status: "Online", avatarColor: "#dc2626", avatarSeed: 6, specialty: "16-Bit Grid & Sprites Generator", posX: "70%", posY: "52%", task: "วาดรูปประกอบ Map และตัวละครหลัก" },
    { name: "Helper Bot", role: "Support", status: "Idle", avatarColor: "#0284c7", avatarSeed: 7, specialty: "QA Auditing & API Documenter", posX: "56%", posY: "66%", task: "ช่วยรันเทสต์ E2E และเคลียร์ความจำสำรอง" }
  ]);

  // Activity feed
  const [activities, setActivities] = useState<ActivityItem[]>([
    { id: "act-1", agent: "UI/UX Agent", action: "ปรับแก้ดีไซน์", target: "Inventory Widget", time: "2m ago", type: "react" },
    { id: "act-2", agent: "Backend Agent", action: "ดีพลอยบั๊กฟิกซ์", target: "/player/quest API", time: "5m ago", type: "backend" },
    { id: "act-3", agent: "Art Agent", action: "นำเข้า Sprite", target: "มอนสเตอร์ระดับสูง", time: "10m ago", type: "art" },
    { id: "act-4", agent: "Database Agent", action: "แก้โครงสร้าง", target: "player_inventories schema", time: "15m ago", type: "db" }
  ]);

  // Messages Thread
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "m-1", sender: "AI Manager", role: "Manager", text: "ยินดีต้อนรับท่าน Dev Master สู่แผงควบคุมระบบ! ทีมงาน AI พร้อมรับคำสั่งพิมพ์งานแล้วครับ", timestamp: "06:40", avatarColor: "#2563eb", isUser: false },
    { id: "m-2", sender: "AI Manager", role: "Manager", text: "ท่านสามารถพิมพ์ระบุฟีเจอร์ที่อยากให้สร้างในแชตได้ทันที เช่น: 'สร้างระบบ Quest ใหม่', 'ทำระบบ Login ด้วย LINE' หรือพิมพ์งานทั่วไป ระบบจะรัน Flow Blueprint อัตโนมัติ!", timestamp: "06:41", avatarColor: "#2563eb", isUser: false }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Speech bubbles state for AI Agents talking
  const [activeBubbles, setActiveBubbles] = useState<Record<string, string>>({});

  // State for active dynamic flow simulation
  const [simulation, setSimulation] = useState<ActiveSimulation | null>(null);

  // Idle speech bubbles simulation for AI agents
  useEffect(() => {
    const idlePhrases: Record<string, string[]> = {
      "AI Manager": [
        "งานวันนี้ก้าวหน้าไปเยอะเลยครับทีม! 📊",
        "เช็กกระดานบอร์ดงานกันด้วยนะครับ",
        "Orchestration flow เสถียร 100% ครับ",
        "กาแฟเซ็ตบ่ายมาแล้วครับพี่ๆ ☕"
      ],
      "AI Master Agent": [
        "กำลังประมวลผลคำสั่งจาก Dev Master... ⚡",
        "โครงสร้างระบบโดยรวมแข็งแกร่งมาก",
        "เตรียมพร้อมดีพลอยแพทช์ใหม่เสมอครับ",
        "ระบบพร้อมรับคำสั่งพัฒนาใหม่ครับ"
      ],
      "Database Agent": [
        "Migrate ฐานข้อมูลเรียบร้อย ไร้แรงปะทะ SQL!",
        "กำลังขยายตาราง indexes เพื่อความเร็ว ⚡",
        "Backup ข้อมูลเสร็จไปอีกชุด ปลอดภัยชัวร์",
        "ใครเขียน Query ค้างไว้ มาช่วยจูนความเร็วหน่อย"
      ],
      "Backend Agent": [
        "เขียน FastAPI ปล่อย WebSocket ลื่นปรี๊ด 🚀",
        "เขียน Logic เสร็จแล้ว ส่งต่อไปทีม UI/UX เลย!",
        "ล้าง Memory Cache เคลียร์แรมเซิร์ฟเวอร์เรียบร้อย",
        "บั๊กกวนใจเคลียร์หมดเกลี้ยง 100%!"
      ],
      "UI/UX Agent": [
        "ขยับปุ่ม Inventory ไปทางซ้ายอีก 2px ดีกว่า 🎨",
        "หน้าจอบนโมบายลื่นไหล เรสปอนซีฟสุดๆ",
        "จัดคู่สีนีออนขอบส้มตัดดำ ดูแพงพรีเมียมขึ้นเยอะ!",
        "ปุ่มเรืองแสงเวลา Hover สวยมากครับ"
      ],
      "Art Agent": [
        "วาดสไปรท์ไอเทมแรร์ชิ้นใหม่เสร็จละ พิกเซลอาร์ตสุดแจ่ม!",
        "กำลังอนิเมทท่าเดินของบอสประจำด่าน 👾",
        "จัดสัดส่วนสีสันตัวละครพิกเซลสมบูรณ์แบบ",
        "ขอเวลาดีไซน์รูปประกอบ Map เพิ่มแป๊บครับ"
      ],
      "Helper Bot": [
        "รันสคริปต์เทสต์ E2E ผ่านหมด 100% 🤖",
        "ช่วยทำ API documents ครบทุกเส้นแล้วครับ",
        "คอยทำความสะอาดหน่วยความจำแคชของระบบอยู่ครับ",
        "ความสมบูรณ์ของเซิร์ฟเวอร์ US-EAST ปกติดี"
      ]
    };

    const interval = setInterval(() => {
      // If simulation is running, let active simulation handle dialogue bubbles
      if (simulation && simulation.isRunning) return;

      // Select a random agent
      const randomAgent = agents[Math.floor(Math.random() * agents.length)];
      if (!randomAgent) return;

      const phrases = idlePhrases[randomAgent.name] || idlePhrases[randomAgent.role] || ["บิ๊บ... สแตนด์บายครับ!"];
      const randomText = phrases[Math.floor(Math.random() * phrases.length)];

      // Trigger bubble
      setActiveBubbles(prev => ({
        ...prev,
        [randomAgent.name]: randomText
      }));

      // Dismiss bubble after 4.5 seconds
      setTimeout(() => {
        setActiveBubbles(prev => {
          const next = { ...prev };
          delete next[randomAgent.name];
          return next;
        });
      }, 4500);

    }, 8000); // Trigger a dialogue bubble every 8 seconds

    return () => clearInterval(interval);
  }, [agents, simulation]);

  // Fluctuations of stats
  useEffect(() => {
    const interval = setInterval(() => {
      setGold(prev => +(prev + (Math.random() > 0.65 ? 0.05 : -0.02)).toFixed(2));
      setAffiliateEarn(prev => +(prev + (Math.random() > 0.5 ? 0.015 : -0.008)).toFixed(2));
      setGridBotROI(prev => +(prev + (Math.random() > 0.5 ? 0.15 : -0.15)).toFixed(2));
      setGridProfit(prev => +(prev + (Math.random() > 0.5 ? 0.03 : -0.01)).toFixed(2));
      setServerPing(prev => Math.max(30, Math.min(80, Math.round(prev + (Math.random() > 0.5 ? 3 : -3)))));
      
      // Update individual tasks progress
      setTasks(prevTasks => 
        prevTasks.map(t => {
          if (t.status === "In Progress" && t.progress < 95 && Math.random() > 0.75) {
            const nextProgress = t.progress + Math.round(Math.random() * 5);
            return { ...t, progress: Math.min(99, nextProgress) };
          }
          return t;
        })
      );
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Simulation runner handler
  useEffect(() => {
    if (!simulation || !simulation.isRunning) return;

    const currentStep = simulation.plan[simulation.currentStepIndex];
    if (!currentStep) {
      // Simulation finished processing steps, wait for human approval
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      setChatMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "AI Manager",
          role: "Manager",
          text: `🔔 แผนงานได้รับการประมวลผลเสร็จสิ้นครบถ้วนทุกขั้นตอน! ขอเชิญท่าน Dev Master ตรวจสอบและกดอนุมัติงาน (Approve) บนบอร์ดขวาเพื่อนำชิ้นงานไปดีพลอยครับ!`,
          timestamp: timeStr,
          avatarColor: "#2563eb",
          isUser: false
        }
      ]);

      // Manager announces completion via speech bubble
      setActiveBubbles(prev => ({
        ...prev,
        "AI Manager": "🎉 บลูปริ้นท์เสร็จครบถ้วน 100% แล้วครับ Dev Master! เชิญกดตรวจรับงานบนบอร์ดได้เลย!"
      }));
      setTimeout(() => {
        setActiveBubbles(prev => {
          const next = { ...prev };
          delete next["AI Manager"];
          return next;
        });
      }, 5000);

      // Reset agents state to idle
      setAgents(prev => prev.map(a => ({ ...a, status: "Online" })));
      
      setSimulation(prev => prev ? { ...prev, isRunning: false } : null);
      return;
    }

    // Set matching agent to 'Working' status and update task info
    setAgents(prev => 
      prev.map(a => {
        if (a.name === currentStep.agent) {
          return { ...a, status: "Working", task: `กำลังทำงาน: ${currentStep.action}` };
        }
        return { ...a, status: a.status === "Working" ? "Online" : a.status };
      })
    );

    // Show speech bubble on the working agent saying their active task
    setActiveBubbles(prev => ({
      ...prev,
      [currentStep.agent]: `🛠️ ขั้นตอนที่ ${currentStep.step}: กำลังทำการ ${currentStep.action} ครับ!`
    }));

    // AI typing simulator before agent comments in chat
    setIsTyping(true);

    const timer = setTimeout(() => {
      setIsTyping(false);
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      // 1. Post Agent comment
      setChatMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: currentStep.agent,
          role: currentStep.agent.includes("Manager") ? "Manager" : currentStep.agent.split(" ")[0] || "Agent",
          text: `[ดำเนินการขั้นตอนที่ ${currentStep.step}] ➔ ${currentStep.details}`,
          timestamp: timeStr,
          avatarColor: currentStep.color,
          isUser: false
        }
      ]);

      // Update speech bubble to show task completed successfully
      setActiveBubbles(prev => ({
        ...prev,
        [currentStep.agent]: `✅ ทำ ${currentStep.action} เสร็จสมบูรณ์แล้วครับ!`
      }));

      // 2. Add E2E log / update task progress
      const currentTaskId = simulation.taskIds[simulation.currentStepIndex];
      setTasks(prev => 
        prev.map(t => {
          if (t.id === currentTaskId) {
            return { ...t, progress: 100, status: "Review" };
          }
          return t;
        })
      );

      // 3. Log to general activity monitor
      setActivities(prev => [
        {
          id: Math.random().toString(),
          agent: currentStep.agent,
          action: "ส่งชิ้นงานตรวจสอบ",
          target: currentStep.action,
          time: "Just now",
          type: currentStep.agent.includes("UI") ? "react" : currentStep.agent.includes("Backend") ? "backend" : currentStep.agent.includes("Art") ? "art" : currentStep.agent.includes("Database") ? "db" : "system"
        },
        ...prev
      ]);

      // Move simulation step forward
      setSimulation(prev => {
        if (!prev) return null;
        
        // Let the "completed" speech bubble show for 2.5 seconds, then clear it
        setTimeout(() => {
          setActiveBubbles(prevBubbles => {
            const next = { ...prevBubbles };
            delete next[currentStep.agent];
            return next;
          });
        }, 2500);

        return {
          ...prev,
          currentStepIndex: prev.currentStepIndex + 1
        };
      });

    }, 5500); // Process each development step in 5.5 seconds

    return () => clearTimeout(timer);

  }, [simulation]);

  // Handle task status progression
  const handleProgressTask = (taskId: string) => {
    setTasks(prevTasks => 
      prevTasks.map(t => {
        if (t.id === taskId) {
          if (t.status === "In Progress") {
            setActivities(prev => [
              { id: Math.random().toString(), agent: t.agent, action: "ส่งงานให้ตรวจสอบ", target: t.name, time: "Just now", type: "system" },
              ...prev
            ]);
            return { ...t, status: "Review", progress: 100 };
          } else if (t.status === "Review") {
            setActivities(prev => [
              { id: Math.random().toString(), agent: "AI Master Agent", action: "อนุมัติงานเรียบร้อย", target: t.name, time: "Just now", type: "system" },
              ...prev
            ]);
            setProjectProgress(p => Math.min(100, p + 1.5));
            setGold(g => g + 250); // reward gold
            setGems(gm => gm + 50); // reward gems
            return { ...t, status: "Completed" };
          }
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    const newTask: Task = {
      id: Math.random().toString(),
      name: newTaskName,
      progress: 0,
      status: "In Progress",
      agent: newTaskAgent
    };

    setTasks(prev => [...prev, newTask]);
    setNewTaskName("");
    setIsAddingTask(false);

    setActivities(prev => [
      { id: Math.random().toString(), agent: "Dev Master", action: "มอบหมายภารกิจ", target: newTaskName, time: "Just now", type: "system" },
      ...prev
    ]);
  };

  const handleAddAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName.trim()) return;

    const newAgent: Agent = {
      name: newAgentName,
      role: newAgentSpecialty.split(" ")[0] || "Agent",
      status: "Online",
      avatarColor: ["#db2777", "#ea580c", "#059669", "#2563eb", "#a855f7"][Math.floor(Math.random() * 5)],
      avatarSeed: Math.floor(Math.random() * 100),
      specialty: newAgentSpecialty,
      posX: `${35 + Math.floor(Math.random() * 45)}%`,
      posY: `${38 + Math.floor(Math.random() * 15)}%`,
      task: "สแตนด์บายเตรียมรับชิ้นงาน..."
    };

    setAgents(prev => [...prev, newAgent]);
    setNewAgentName("");
    setIsAddingAgent(false);

    setActivities(prev => [
      { id: Math.random().toString(), agent: "System", action: "ติดตั้งเอเจนท์สำเร็จ", target: newAgentName, time: "Just now", type: "system" },
      ...prev
    ]);
  };

  // Process Dev Master input prompt and parse workflow matching blueprint
  const parseTaskAndStartSimulation = (taskText: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Prompt User Message
    setChatMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender: "Dev Master",
        role: "Lead Director",
        text: taskText,
        timestamp: timeStr,
        avatarColor: "#ffd700",
        isUser: true
      }
    ]);

    // Orchestrator intercept
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      
      let taskName = taskText;
      let planSteps: SimulationStep[] = [];

      // Blueprint routing options based on prompt keywords
      if (taskText.includes("Quest") || taskText.includes("เควส")) {
        taskName = "สร้างระบบ Quest สเปเชียล";
        planSteps = [
          { step: 1, agent: "Database Agent", action: "สร้าง table quests, player_quests", output: " quests schema created successfully in database", color: "#059669", details: "ออกแบบตารางจัดเก็บทะเบียนเควสต์ ตารางการรับเควสต์ของผู้เล่น และเพิ่มดัชนีคีย์หลักเรียบร้อย" },
          { step: 2, agent: "Backend Agent", action: "API POST /quest/accept และ /quest/complete", output: "API endpoints completed with 4 E2E test-suite runs", color: "#ea580c", details: "เขียน API ดึงเควสต์, การอัปเดตสถานะการเล่น และสูตรการคำนวณการจ่ายรางวัล (Gold & XP) เรียบร้อย" },
          { step: 3, agent: "UI/UX Agent", action: "หน้าจอ Quest Log UI Component", output: "Completed responsive Quest Log HUD component", color: "#db2777", details: "ประกอบการ์ดเควสต์หลัก เควสต์รอง แถบแสดงแถบความคืบหน้า และปุ่มคลิกเคลมรางวัลแบบเรืองแสง" },
          { step: 4, agent: "Helper Bot", action: "เขียน API Docs + เทสต์ E2E flow ทะเบียนเควสต์", output: "Integrations passed 100% with written docs updated", color: "#0284c7", details: "จัดทำคู่มือ API ดึงข้อมูลเควสต์, รันเทสต์กระบวนการรับเควสต์ยันจ่ายรางวัลครบ 100% สภาพปกติ" }
        ];
      } else if (taskText.includes("LINE") || taskText.includes("Login") || taskText.includes("ล็อกอิน")) {
        taskName = "ระบบยืนยันตน LINE Login";
        planSteps = [
          { step: 1, agent: "Database Agent", action: "เพิ่มฟิลด์ line_id และ user_sessions", output: "Updated Users table with indexes", color: "#059669", details: "เพิ่มโครงสร้างข้อมูลบัญชี LINE สำหรับการแมปกับไอดีหลัก พร้อมเพิ่มดัชนีตรวจสอบไอดี" },
          { step: 2, agent: "Backend Agent", action: "API OAuth2 Callback & User session", output: "Callback routes written with JWT session auth", color: "#ea580c", details: "เชื่อมต่อเซิร์ฟเวอร์กับ LINE SDK เขียนระบบเรียกกลับดึงข้อมูลโปรไฟล์ผู้เล่น และออก JWT Token" },
          { step: 3, agent: "UI/UX Agent", action: "หน้าต่าง Log-in Modal + LINE Brand style Button", output: "Login page UI updated with green neon LINE login option", color: "#db2777", details: "ดีไซน์กรอบป๊อปอัปเข้าสู่ระบบ ปรับขนาดปุ่มสีเขียวแบรนด์ LINE รองรับพิกัดหน้าจอมือถือ" },
          { step: 4, agent: "Helper Bot", action: "ตรวจสอบความปลอดภัย JWT + E2E Auth test", output: "100% Security Audits passed. 3 E2E test scripts succeed.", color: "#0284c7", details: "เช็กช่องโหว่ความเสถียรโทเค็น, รันระบบทดสอบการส่งผู้ใช้ข้ามหน้าไปยัง Dashboard สำเร็จปกติ" }
        ];
      } else if (taskText.includes("Inventory") || taskText.includes("กระเป๋า") || taskText.includes("สต็อก")) {
        taskName = "ระบบกระเป๋าเก็บไอเทม Inventory";
        planSteps = [
          { step: 1, agent: "Database Agent", action: "ออกแบบตาราง items และ player_inventories", output: "items relation layout deployed on DB", color: "#059669", details: "สร้างความสัมพันธ์ฐานข้อมูล ไอเท็มย่อย การสวมใส่ และไอดีเจ้าของเพื่อรองรับการดึงข้อมูลความเร็วสูง" },
          { step: 2, agent: "Backend Agent", action: "API GET /player/inventory และสแต็ก formulas", output: "Prisma queries written with optimized speed response", color: "#ea580c", details: "พัฒนา API ดึงของในตัวผู้เล่น, ฟังก์ชันสำหรับจำกัดจำนวนสแต็กของซ้ำ และความเสถียรในการสลับไอเท็ม" },
          { step: 3, agent: "UI/UX Agent", action: "ตารางตู้เก็บของ 8x8 Grid Item Inventory", output: "Render grid inventory with smooth hover card preview details", color: "#db2777", details: "ออกแบบกริดสี่เหลี่ยมเก็บของ ปรับสีขอบตามความหายากไอเทม (ทอง, ม่วง, ฟ้า, ขาว) พร้อมระบบ Inspect" },
          { step: 4, agent: "Helper Bot", action: "จำลอง Stress test ส่งของพร้อมกัน 500 ยูสเซอร์", output: "Inventory loading response time < 80ms under stress load", color: "#0284c7", details: "ทดสอบการดึงข้อมูลพร้อมๆ กันจำนวนมาก, อัปเดตไฟล์ README รายละเอียดอ็อบเจ็กต์ไอเท็ม" }
        ];
      } else {
        // Fallback dynamic parser for custom task input (docflow blueprint compliance)
        taskName = `พัฒนาระบบ: ${taskText.substring(0, 24)}...`;
        planSteps = [
          { step: 1, agent: "Database Agent", action: `ออกแบบโมเดล DB สำหรับ ${taskText.substring(0,10)}`, output: "Migration files generated", color: "#059669", details: `วิเคราะห์โครงสร้างฐานข้อมูล คัดเลือกคีย์หลักเพื่อใช้สำหรับฟีเจอร์ ${taskText.substring(0,15)}` },
          { step: 2, agent: "Backend Agent", action: `พัฒนา API logic สำหรับ ${taskText.substring(0,10)}`, output: "API routes created and verified", color: "#ea580c", details: `เขียนตรรกะระบบ การดึงประมวลค่าเบื้องต้นของระบบ ${taskText.substring(0,15)} และตั้งค่าความปลอดภัยเบื้องต้น` },
          { step: 3, agent: "UI/UX Agent", action: `สร้าง React components สำหรับ ${taskText.substring(0,10)}`, output: "Responsive visual blocks generated", color: "#db2777", details: `ออกแบบและประกอบปุ่ม แผงควบคุม คาร์ดสถานะ สำหรับเชื่อมระบบ ${taskText.substring(0,15)} เข้าหลังบ้าน` },
          { step: 4, agent: "Helper Bot", action: `เขียนเอกสารการใช้คู่มือ E2E test สำหรับ ${taskText.substring(0,10)}`, output: "QA checklist confirmed", color: "#0284c7", details: `รันเทสต์ภาพรวมการเชื่อมต่อระบบ ดึงข้อมูล ทดลองใช้งาน และทำคู่มือสำหรับโปรแกรมเมอร์รุ่นใหม่` }
        ];
      }

      // Generate task records on the Tasks Sidebar for these 4 Steps
      const generatedTaskIds: string[] = [];
      const newGeneratedTasks: Task[] = planSteps.map((stepItem, index) => {
        const id = `sim-${Date.now()}-${index}`;
        generatedTaskIds.push(id);
        return {
          id,
          name: `${stepItem.agent.split(" ")[0]}: ${stepItem.action}`,
          progress: 0,
          status: "In Progress",
          agent: stepItem.agent,
          simulationStep: stepItem.step
        };
      });

      // Post Orchestrator confirmation
      setChatMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "AI Manager",
          role: "Manager",
          text: `🎯 ได้รับคำสั่งสร้างภารกิจย่อยจากหัวหน้า Dev Master เรียบร้อย!
          ⚙️ ภารกิจหลัก: "${taskName}"
          
          Orchestrator Plan Deployed (JSON):`,
          timestamp: timeStr,
          avatarColor: "#2563eb",
          isUser: false
        },
        {
          id: Math.random().toString(),
          sender: "AI Manager",
          role: "Manager",
          text: JSON.stringify({
            task: taskName,
            plan: planSteps.map(p => ({
              step: p.step,
              agent: p.agent.toLowerCase().replace(/ /g, "_"),
              action: p.action,
              output: p.output
            })),
            status: "in_progress"
          }, null, 2),
          timestamp: timeStr,
          avatarColor: "#2563eb",
          isUser: false,
          isJson: true
        }
      ]);

      // Add to tasks list
      setTasks(prev => [...newGeneratedTasks, ...prev]);

      // Set active simulation
      setSimulation({
        taskName,
        plan: planSteps,
        currentStepIndex: 0,
        isRunning: true,
        taskIds: generatedTaskIds
      });

    }, 1800);
  };

  return (
    <div className="app-layout">
      
      {/* ==================== 1. LEFT SIDEBAR ==================== */}
      <aside className="sidebar-left">
        
        {/* LOGO */}
        <div className="logo-section">
          <div className="logo-icon">👾</div>
          <div>
            <h1 className="logo-title">PIXEL DREAM</h1>
            <p className="logo-subtitle">GAMES - STUDIO</p>
          </div>
        </div>

        {/* ACTIVE PROJECT CARD */}
        <div className="project-card">
          <div className="project-card-header">
            <span>ACTIVE PROJECT</span>
            <span className="user-role-text">RPG v1.0</span>
          </div>
          
          <div className="project-card-title-row">
            <div className="project-icon-box">📁</div>
            <div className="project-info">
              <h3 className="project-title">PIXEL DREAM RPG</h3>
              <p className="project-desc font-mono">In Development</p>
            </div>
          </div>

          <div className="project-progress-row">
            <span>Overall Progress</span>
            <span className="widget-roi-good">{projectProgress.toFixed(1)}%</span>
          </div>
          
          <div className="cyber-progress-bg">
            <div 
              className="cyber-progress-fill" 
              style={{ width: `${projectProgress}%`, background: "linear-gradient(90deg, #2962ff, #00e676)" }}
            ></div>
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="nav-menu">
          <p className="nav-label">Menu</p>
          
          {[
            { id: "Dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "Agents", label: "AI Agents", icon: Bot },
            { id: "Tasks", label: "Tasks", icon: CheckSquare },
            { id: "Code", label: "Code Editor", icon: Code2 },
            { id: "Assets", label: "Assets", icon: Layers },
            { id: "Market", label: "Marketplace", icon: Sparkles },
            { id: "Deploys", label: "Deployments", icon: Activity },
            { id: "Reports", label: "Reports", icon: FolderGit2 }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeSidebarMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSidebarMenu(item.id)}
                className={`nav-item ${isActive ? "active" : ""}`}
              >
                <div className="nav-icon-container">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.id === "Tasks" && (
                  <span className="nav-badge">
                    {tasks.filter(t => t.status !== "Completed").length}
                  </span>
                )}
                {item.id === "Agents" && (
                  <span className="status-dot-green" style={{ position: "static", display: "inline-block" }}></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* HUD SYSTEM CONTROL CENTER (Option 1: In the Sidebar) */}
        <div className="sidebar-hud-section">
          <p className="nav-label">HUD PANELS</p>
          <div className="hud-accordions">

            {/* W1: PIXEL AFFILIATE ACCORDION */}
            <div className="hud-accordion-card">
              <div 
                className="hud-accordion-header" 
                onClick={() => setIsAffiliateOpen(!isAffiliateOpen)}
              >
                <div className="hud-accordion-title-box">
                  <DollarSign className="w-3.5 h-3.5 text-yellow-500" />
                  <span className="hud-accordion-title">PIXEL AFFILIATE v4</span>
                </div>
                <span className={`hud-accordion-toggle-icon ${isAffiliateOpen ? "open" : ""}`}>
                  {isAffiliateOpen ? "▼" : "▶"}
                </span>
              </div>

              {isAffiliateOpen && (
                <div className="hud-accordion-body">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span className="win-large-val" style={{ color: "#ffd700", fontSize: "14px" }}>${affiliateEarn.toFixed(2)}</span>
                    <span className="widget-roi-good font-mono text-[8px]">+$2.09 (3.18%)</span>
                  </div>
                  <div className="text-[7px] font-mono text-fuchsia-400">
                    24H.VOLUME: 8,432.14 PIXEL
                  </div>
                  <div className="win-list" style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "4px", gap: "2px", margin: "0" }}>
                    <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px", margin: "0" }}>
                      <span className="win-label">Pending:</span>
                      <span className="win-value font-mono">$2.09</span>
                    </div>
                    <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px", margin: "0" }}>
                      <span className="win-label">Sold:</span>
                      <span className="win-value font-mono">$8.80</span>
                    </div>
                    <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px", margin: "0" }}>
                      <span className="win-label">Earn:</span>
                      <span className="win-value font-mono" style={{ color: "#00e676" }}>$11.90</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* W2: GRID BOT ACCORDION */}
            <div className="hud-accordion-card">
              <div 
                className="hud-accordion-header" 
                onClick={() => setIsGridBotOpen(!isGridBotOpen)}
              >
                <div className="hud-accordion-title-box">
                  <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
                  <span className="hud-accordion-title">GRID BOT</span>
                </div>
                <span className={`hud-accordion-toggle-icon ${isGridBotOpen ? "open" : ""}`}>
                  {isGridBotOpen ? "▼" : "▶"}
                </span>
              </div>

              {isGridBotOpen && (
                <div className="hud-accordion-body" style={{ gap: "3px" }}>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">ROI:</span>
                    <span className="win-value widget-roi-bad font-mono">{gridBotROI.toFixed(2)}%</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Followers:</span>
                    <span className="win-value font-mono text-blue-400">+131.96</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Grid Profit:</span>
                    <span className="win-value widget-roi-good font-mono">+${gridProfit.toFixed(2)}</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Unclaim:</span>
                    <span className="win-value font-mono" style={{ color: "#00e676", fontSize: "7.5px" }}>0.6025 = 0.00415</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Status:</span>
                    <span className="win-sub-status" style={{ fontSize: "7px", padding: "1px 4px" }}>RUNNING</span>
                  </div>
                  <div className="win-row" style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "4px", fontSize: "8px", display: "flex", justifyContent: "space-between" }}>
                    <span className="win-label">REFERRAL:</span>
                    <span className="win-value font-mono text-slate-300">ZL1288</span>
                  </div>
                </div>
              )}
            </div>

            {/* W3: VE TRADING ACCORDION */}
            <div className="hud-accordion-card">
              <div 
                className="hud-accordion-header" 
                onClick={() => setIsVeTradingOpen(!isVeTradingOpen)}
              >
                <div className="hud-accordion-title-box">
                  <Activity className="w-3.5 h-3.5 text-purple-400" />
                  <span className="hud-accordion-title">VE TRADING</span>
                </div>
                <span className={`hud-accordion-toggle-icon ${isVeTradingOpen ? "open" : ""}`}>
                  {isVeTradingOpen ? "▼" : "▶"}
                </span>
              </div>

              {isVeTradingOpen && (
                <div className="hud-accordion-body" style={{ gap: "3px" }}>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Pos. Hold:</span>
                    <span className="win-value font-mono">+$0.00</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Realized:</span>
                    <span className="win-value font-mono">+$0.00</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">Floating:</span>
                    <span className="win-value font-mono">+$0.00</span>
                  </div>
                  <div className="win-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5px" }}>
                    <span className="win-label">PnL %:</span>
                    <span className="win-value widget-roi-good font-mono">0% / 0%</span>
                  </div>
                  <div className="win-row" style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "4px", fontSize: "8px", display: "flex", justifyContent: "space-between" }}>
                    <span className="win-label">POSITIONS:</span>
                    <span className="win-value font-mono text-slate-400">-</span>
                  </div>
                </div>
              )}
            </div>

            {/* W4: AI AGENTS ACCORDION */}
            <div className="hud-accordion-card">
              <div 
                className="hud-accordion-header" 
                onClick={() => setIsAgentsListOpen(!isAgentsListOpen)}
              >
                <div className="hud-accordion-title-box">
                  <Bot className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hud-accordion-title">AI AGENTS ({agents.length})</span>
                </div>
                <span className={`hud-accordion-toggle-icon ${isAgentsListOpen ? "open" : ""}`}>
                  {isAgentsListOpen ? "▼" : "▶"}
                </span>
              </div>

              {isAgentsListOpen && (
                <div className="hud-accordion-body">
                  
                  {/* Inline add agent form inside accordion body */}
                  {isAddingAgent && (
                    <form onSubmit={handleAddAgent} className="inline-agent-form" style={{ margin: "0 0 6px 0", padding: "6px" }}>
                      <div className="form-title-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="form-title" style={{ fontSize: "6.5px" }}>INSTALL MODULE</span>
                        <button type="button" onClick={() => setIsAddingAgent(false)} className="form-close-btn" style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <input 
                        type="text" 
                        value={newAgentName}
                        onChange={(e) => setNewAgentName(e.target.value)}
                        placeholder="ชื่อเอเจนท์..." 
                        className="form-input"
                        style={{ fontSize: "8.5px", padding: "4px", background: "#0d111d", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "3px", color: "#fff" }}
                        required
                      />
                      <select 
                        value={newAgentSpecialty}
                        onChange={(e) => setNewAgentSpecialty(e.target.value)}
                        className="form-select"
                        style={{ fontSize: "8.5px", padding: "4px", background: "#0d111d", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "3px", color: "#fff" }}
                      >
                        <option value="React Agent (Frontend)">React Agent (Frontend)</option>
                        <option value="NodeJS Agent (Backend)">NodeJS Agent (Backend)</option>
                        <option value="QA Tester (QA)">QA Tester (QA)</option>
                        <option value="Copywriter (SEO)">Copywriter (SEO)</option>
                      </select>
                      <button type="submit" className="form-submit-btn" style={{ fontSize: "8px", padding: "4px", backgroundColor: "#2563eb", border: "none", borderRadius: "3px", color: "#fff", fontWeight: "bold", cursor: "pointer" }}>
                        + บรรจุตำแหน่ง
                      </button>
                    </form>
                  )}

                  <div className="widget-list" style={{ display: "flex", flexDirection: "column", gap: "4px", maxHeight: "140px", overflowY: "auto", paddingRight: "2px" }}>
                    {agents.map((agent) => (
                      <div 
                        key={agent.name}
                        onClick={() => setSelectedAgent(agent)}
                        className="agent-row-item"
                        style={{ padding: "4px 6px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "4px", cursor: "pointer" }}
                      >
                        <div className="agent-row-profile" style={{ gap: "4px", display: "flex", alignItems: "center" }}>
                          <div 
                            className="agent-row-avatar"
                            style={{ backgroundColor: agent.avatarColor, width: "16px", height: "16px", overflow: "hidden", position: "relative", borderRadius: "3px" }}
                          >
                            <img src={getAgentAvatarUrl(agent.name)} alt={agent.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          </div>
                          <div className="agent-row-info">
                            <h4 className="agent-row-name" style={{ fontSize: "8.5px", color: "#fff", margin: "0" }}>{agent.name.split(" ")[0]}</h4>
                            <p className="agent-row-specialty" style={{ fontSize: "6px", color: "#64748b", margin: "0" }}>{agent.role}</p>
                          </div>
                        </div>
                        
                        <span className="agent-row-status" style={{ gap: "3px", display: "flex", alignItems: "center" }}>
                          <span className="pulse-dot green" style={{ width: "4px", height: "4px", backgroundColor: agent.status === "Working" ? "#ff9100" : "#00e676" }}></span>
                          <span className="agent-status-text font-mono" style={{ fontSize: "6.5px" }}>{agent.status}</span>
                        </span>
                      </div>
                    ))}
                    
                    {!isAddingAgent && (
                      <button 
                        onClick={() => setIsAddingAgent(true)}
                        className="task-card-action-btn"
                        style={{ width: "100%", marginTop: "2px", padding: "3px", fontSize: "7.5px" }}
                      >
                        + Add Agent
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* SERVER STATUS */}
        <div className="server-status-card">
          <div className="server-label-row">
            <span>SERVER (US-EAST-1)</span>
            <span className="widget-roi-good">99.9%</span>
          </div>
          <div className="server-metric">
            <div className="server-metric-left">
              <Server className="w-3.5 h-3.5 text-slate-500" />
              <span>Ping Status</span>
            </div>
            <span className="widget-roi-good font-mono">{serverPing}ms</span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="logo-subtitle" style={{ textAlign: "center", color: "#334155", fontSize: "7px", marginTop: "auto" }}>
          v2.5.1 • PIXEL TEAM SYSTEM©<br/>2026 PIXEL DREAM GAMES
        </div>

      </aside>

      {/* ==================== 2. HEADER ==================== */}
      <header className="header-container">
        
        {/* Navigation Tabs */}
        <div className="header-tabs">
          {["Dashboard", "Projects", "AI Agents", "Assets", "Team", "Analytics", "Settings"].map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`header-tab-btn ${isActive ? "active" : ""}`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Currency & Profiler stats */}
        <div className="header-right-panel">
          
          <div className="stat-pill stat-pill-gold">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="stat-pill-text">
              {gold.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="stat-pill stat-pill-gem">
            <Gem className="w-4 h-4 text-fuchsia-400" />
            <span className="stat-pill-text">
              {gems.toLocaleString()}
            </span>
          </div>

          <button className="notification-btn">
            <Bell className="w-4 h-4" />
            <span className="notification-badge"></span>
          </button>

          <div className="header-user-badge">
            <div className="header-user-avatar">👑</div>
            <div className="header-user-info">
              <p className="header-user-name">dev_master</p>
              <p className="header-user-level font-mono">Level 28</p>
            </div>
          </div>

        </div>

      </header>

      {/* ==================== 3. CENTRAL WORKSPACE CENTER ==================== */}
      <main className="main-content">
        
        {/* Full-bleed Visual Desktop Background Image */}
        <div className="workspace-room">
          <Image 
            src="/office.png" 
            alt="Pixel Game Dev Office Background" 
            fill
            priority
            className="room-image-cover" 
          />
        </div>

        {/* Cyber Scanning Line glowing overlay */}
        <div className="scanline-effect" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 6 }}></div>

        {/* Visual interactive hot-spots for AI Agents in the office */}
        {agents.map((agent) => (
          <div 
            key={agent.name}
            className="agent-node"
            style={{ 
              left: agent.posX, 
              top: agent.posY,
              transform: "translate(-50%, -50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "absolute",
              width: "105px",
              height: "105px",
              pointerEvents: "none"
            }}
          >
            {/* Speech Bubble floating above character head */}
            {activeBubbles[agent.name] && (
              <div className="agent-speech-bubble">
                <span>{activeBubbles[agent.name]}</span>
                <div className="bubble-tail"></div>
              </div>
            )}

            {/* The Pixel character PNG Sprite (1080x1080 scaled down and zoomed 1.25x to crop empty borders) */}
            <img 
              src={getAgentAvatarUrl(agent.name)} 
              alt={agent.name} 
              style={{ 
                width: "100%", 
                height: "100%", 
                objectFit: "contain",
                pointerEvents: "auto",
                cursor: "pointer",
                filter: agent.status === "Working" ? "drop-shadow(0 0 12px #ff9100) drop-shadow(0 0 4px #ff9100)" : "none",
                transform: "scale(1.25)",
                transformOrigin: "center"
              }} 
              onClick={() => setSelectedAgent(agent)}
            />

            {/* Nametag absolutely positioned below the centered character */}
            <div 
              className="agent-nametag" 
              style={{ 
                position: "absolute",
                bottom: "6px",
                left: "50%",
                transform: "translateX(-50%)",
                borderColor: agent.status === "Working" ? "var(--accent-neon-orange)" : "var(--border-color)",
                boxShadow: agent.status === "Working" ? "0 0 10px rgba(255, 145, 0, 0.4)" : "0 4px 10px rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "2px 6px",
                pointerEvents: "auto",
                cursor: "pointer"
              }}
              onClick={() => setSelectedAgent(agent)}
            >
              <div 
                className="agent-avatar-ring" 
                style={{ 
                  backgroundColor: agent.status === "Online" ? "#00e676" : agent.status === "Working" ? "#ff9100" : "#0284c7",
                  boxShadow: `0 0 5px ${agent.status === "Online" ? "#00e676" : agent.status === "Working" ? "#ff9100" : "#0284c7"}` 
                }}
              ></div>
              <span>{agent.name}</span>
              {agent.status === "Working" && (
                <span className="text-[7.5px] font-mono text-[#ff9100] animate-pulse">🛠️ DEV</span>
              )}
            </div>
          </div>
        ))}

        {/* Clicking an agent opens a sleek details card popup in the center of the office */}
        {selectedAgent && (
          <div className="agent-detail-card">
            <div className="agent-detail-header">
              <div className="agent-detail-profile">
                <div 
                  className="agent-detail-icon"
                  style={{ backgroundColor: selectedAgent.avatarColor, overflow: "hidden", position: "relative" }}
                >
                  <img src={getAgentAvatarUrl(selectedAgent.name)} alt={selectedAgent.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div className="agent-detail-title-col">
                  <h3 className="agent-detail-name">{selectedAgent.name}</h3>
                  <p className="agent-detail-role font-mono">{selectedAgent.role}</p>
                </div>
              </div>
              
              <button 
                onClick={() => setSelectedAgent(null)}
                className="agent-detail-close-btn"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="agent-detail-body">
              <div className="agent-detail-row">
                <span className="agent-detail-label">Specialty:</span>
                <span className="agent-detail-val">{selectedAgent.specialty}</span>
              </div>
              <div className="agent-detail-row">
                <span className="agent-detail-label">Status:</span>
                <span className="agent-row-status">
                  <span className={`pulse-dot ${selectedAgent.status === "Online" ? "green" : selectedAgent.status === "Working" ? "orange" : "blue"}`}></span>
                  <span className="agent-status-text font-mono" style={{ color: selectedAgent.status === "Online" ? "#00e676" : selectedAgent.status === "Working" ? "#ff9100" : "#0284c7" }}>
                    {selectedAgent.status}
                  </span>
                </span>
              </div>
              
              <div className="agent-task-box">
                <span className="agent-task-title font-mono">Current active task:</span>
                <p className="agent-task-text">{selectedAgent.task || "พักรอกระบวนการงาน..."}</p>
              </div>
            </div>
            
            <button 
              onClick={() => {
                setSelectedAgent(null);
                parseTaskAndStartSimulation(`เฮ้ ${selectedAgent.name}, ช่วยอัพเดตหรือเทสต์งานสเปเชียลตรงนี้ให้ทีครับ`);
              }}
              className="agent-action-btn"
            >
              <Terminal className="w-4 h-4" />
              <span>ส่งชุดงานกระตุ้นโดยตรง</span>
            </button>
          </div>
        )}

        {/* ==================== ABSOLUTE FLOATING OVERLAYS (THE DESKTOP WIDGETS) ==================== */}
        {/* Note: W1, W2, W3, and W4 are now neatly docked as Collapsible Accordions in the Left Sidebar to keep the office background clean and visible! */}

        {/* W5: PIXEL CHAT & REACTIVE BLUEPRINT PARSER (Bottom Right Overlay) */}
        {isChatOpen && (
          <div className="floating-overlay-card widget-chat">
            <div className="win-header">
              <div className="win-title-box">
                <Terminal className="w-3.5 h-3.5 text-blue-400" />
                <span className="win-title">PIXEL CHAT (BLUEPRINT)</span>
              </div>
              <div className="win-controls">
                <span className="win-dot yellow" onClick={() => setChatMessages([])}></span>
                <span className="win-dot green"></span>
              </div>
            </div>

            <div className="floating-chat-thread">
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`floating-chat-bubble ${msg.isUser ? "user" : ""}`}>
                  <div 
                    className="floating-chat-avatar"
                    style={{ backgroundColor: msg.avatarColor, overflow: "hidden", position: "relative" }}
                  >
                    {msg.isUser ? "👑" : (
                      <img src={getAgentAvatarUrl(msg.sender)} alt={msg.sender} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    )}
                  </div>
                  
                  <div className="chat-bubble-col" style={{ width: msg.isJson ? "240px" : "auto" }}>
                    <div className="chat-bubble-header" style={{ fontSize: "8.5px" }}>
                      <span className="chat-sender-name">{msg.sender.split(" ")[0]}</span>
                      <span className="chat-timestamp" style={{ fontSize: "7px" }}>{msg.timestamp}</span>
                    </div>
                    
                    {msg.isJson ? (
                      <pre className="floating-chat-text" style={{ 
                        fontFamily: "monospace", 
                        fontSize: "7.5px", 
                        overflowX: "auto", 
                        whiteSpace: "pre-wrap",
                        background: "#080a14",
                        border: "1px solid rgba(41, 98, 255, 0.3)",
                        color: "var(--accent-neon-green)"
                      }}>
                        {msg.text}
                      </pre>
                    ) : (
                      <p className="floating-chat-text">
                        {msg.text}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="floating-chat-bubble">
                  <div className="floating-chat-avatar" style={{ backgroundColor: "#2962ff", overflow: "hidden", position: "relative" }}>
                    <img src="/agents/pm-agent.png" alt="AI Manager Typing" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div className="chat-bubble-col">
                    <div className="floating-chat-text">
                      <div className="typing-dots">
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); parseTaskAndStartSimulation(chatInput); }} className="floating-chat-input-row">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="สั่ง AI Dev (เช่น 'สร้างระบบ Quest')..." 
                className="floating-chat-input"
              />
              <button type="submit" className="floating-chat-btn">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

      </main>

      {/* ==================== 4. RIGHT SIDEBAR (TASKS & FEEDS) ==================== */}
      <aside className="sidebar-right">
        
        {/* TASKS MONITOR */}
        <div className="tasks-panel">
          
          <div className="widget-header" style={{ paddingBottom: "8px" }}>
            <div className="widget-title-box">
              <CheckSquare className="w-4 h-4 text-blue-400" />
              <span className="widget-title">TASKS</span>
            </div>
            
            <button 
              onClick={() => setIsAddingTask(true)}
              className="task-card-action-btn"
              style={{ padding: "4px" }}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Inline Add Task Form */}
          {isAddingTask && (
            <form onSubmit={handleAddTask} className="inline-task-form">
              <div className="form-title-row">
                <span className="form-title">ADD WORK NODE</span>
                <button type="button" onClick={() => setIsAddingTask(false)} className="form-close-btn">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              
              <input 
                type="text" 
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                placeholder="ชื่อภารกิจย่อย..." 
                className="form-input"
                required
              />
              
              <select 
                value={newTaskAgent}
                onChange={(e) => setNewTaskAgent(e.target.value)}
                className="form-select"
              >
                {agents.map(a => (
                  <option key={a.name} value={a.name}>{a.name}</option>
                ))}
              </select>
              
              <button type="submit" className="form-submit-btn">
                + มอบหมายงาน
              </button>
            </form>
          )}

          {/* Tasks scroller list */}
          <div className="tasks-scroller">
            
            {/* 1. IN PROGRESS */}
            <div className="task-section">
              <div className="task-section-header">
                <span>In Progress ({tasks.filter(t => t.status === "In Progress").length})</span>
              </div>
              
              <div className="widget-list" style={{ gap: "6px" }}>
                {tasks.filter(t => t.status === "In Progress").map((task) => (
                  <div key={task.id} className="task-card-item">
                    <div className="task-card-top">
                      <div className="task-card-title-col">
                        <h4 className="task-card-name">{task.name}</h4>
                        <p className="task-card-agent">{task.agent}</p>
                      </div>
                      
                      <button 
                        onClick={() => handleProgressTask(task.id)}
                        className="task-card-action-btn"
                      >
                        SEND REVIEW
                      </button>
                    </div>

                    <div className="task-progress-box">
                      <div className="cyber-progress-bg">
                        <div className="cyber-progress-fill" style={{ width: `${task.progress}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. IN REVIEW */}
            <div className="task-section">
              <div className="task-section-header">
                <span style={{ color: "#eab308" }}>Review ({tasks.filter(t => t.status === "Review").length})</span>
              </div>
              
              <div className="widget-list" style={{ gap: "6px" }}>
                {tasks.filter(t => t.status === "Review").map((task) => (
                  <div key={task.id} className="task-card-item" style={{ borderColor: "rgba(234,179,8,0.15)" }}>
                    <div className="task-card-top">
                      <div className="task-card-title-col">
                        <h4 className="task-card-name">{task.name}</h4>
                        <p className="task-card-agent" style={{ color: "#eab308" }}>{task.agent}</p>
                      </div>
                      
                      <div className="task-card-btn-row">
                        <button 
                          onClick={() => handleProgressTask(task.id)}
                          className="task-card-action-btn approve"
                        >
                          APPROVE
                        </button>
                        <button 
                          onClick={() => handleDeleteTask(task.id)}
                          className="task-card-delete-btn"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. COMPLETED */}
            <div className="task-section">
              <div className="task-section-header">
                <span style={{ color: "#00e676" }}>Completed ({tasks.filter(t => t.status === "Completed").length})</span>
              </div>
              
              <div className="widget-list" style={{ gap: "6px" }}>
                {tasks.filter(t => t.status === "Completed").map((task) => (
                  <div key={task.id} className="task-card-item completed">
                    <div className="task-card-top">
                      <div className="task-card-title-col">
                        <h4 className="task-card-name">{task.name}</h4>
                        <p className="task-card-agent" style={{ color: "#475569" }}>{task.agent}</p>
                      </div>
                      
                      <button 
                        onClick={() => handleDeleteTask(task.id)}
                        className="task-card-delete-btn"
                        style={{ background: "transparent", borderColor: "transparent", color: "#475569" }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* ACTIVITY FEED */}
        <div className="activity-feed-panel">
          <div className="widget-header" style={{ paddingBottom: "6px" }}>
            <div className="widget-title-box">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span className="widget-title">ACTIVITY FEED</span>
            </div>
            <span className="room-watermark-status" style={{ fontSize: "7.5px" }}>LIVE</span>
          </div>

          <div className="activity-feed-scroller">
            {activities.map((act) => (
              <div key={act.id} className="activity-item-row">
                <span className={`activity-bullet ${act.type}`}></span>
                <div className="activity-content-box">
                  <p className="activity-item-text">
                    <span className="activity-agent-bold">{act.agent}</span>{" "}
                    <span>{act.action}</span>{" "}
                    <span className="activity-target-blue">{act.target}</span>
                  </p>
                  <span className="activity-item-time">{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </aside>

    </div>
  );
}
