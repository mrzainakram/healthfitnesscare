"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import * as signalR from "@microsoft/signalr";
import { motion } from "framer-motion";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import QueryStatsRoundedIcon from "@mui/icons-material/QueryStatsRounded";
import TableChartRoundedIcon from "@mui/icons-material/TableChartRounded";
import SecurityRoundedIcon from "@mui/icons-material/SecurityRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LocalFireDepartmentOutlinedIcon from "@mui/icons-material/LocalFireDepartmentOutlined";
import FitnessCenterOutlinedIcon from "@mui/icons-material/FitnessCenterOutlined";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import HotelOutlinedIcon from "@mui/icons-material/HotelOutlined";
import RestaurantMenuOutlinedIcon from "@mui/icons-material/RestaurantMenuOutlined";
import DirectionsRunOutlinedIcon from "@mui/icons-material/DirectionsRunOutlined";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/api-client";

type SummaryResponse = {
  periodStart: string;
  periodEnd: string;
  totalCalories: number;
  totalWorkouts: number;
  totalWorkoutMinutes: number;
  totalSleepHours: number;
};

type MealLog = {
  id: string;
  loggedAtUtc: string;
  mealType: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  description: string;
};

type WorkoutLog = {
  id: string;
  loggedAtUtc: string;
  workoutType: string;
  durationMinutes: number;
  caloriesBurned: number;
  intensity: string;
  notes: string;
};

type SleepLog = {
  id: string;
  startUtc: string;
  endUtc: string;
  sleepQualityScore: number;
  totalHours: number;
  notes: string;
};

type Recommendation = {
  recommendationId: string;
  userId: string;
  createdAtUtc: string;
  calorieTarget: number;
  workouts: string[];
  nutritionTips: string[];
};

type ActivityRow = {
  id: string;
  category: "Meal" | "Workout" | "Sleep";
  headline: string;
  impact: string;
  timestamp: string;
  dateIso: string;
};

const MotionPaper = motion(Paper);
const MotionListItemButton = motion(ListItemButton);
const DynamicLineChart = dynamic(
  () => import("@mui/x-charts/LineChart").then((mod) => mod.LineChart),
  { ssr: false }
);

const mealSchema = z.object({
  loggedAtUtc: z.string().min(1),
  mealType: z.string().min(1),
  calories: z.coerce.number().min(0),
  proteinGrams: z.coerce.number().min(0),
  carbsGrams: z.coerce.number().min(0),
  fatGrams: z.coerce.number().min(0),
  description: z.string().optional(),
});

const workoutSchema = z.object({
  loggedAtUtc: z.string().min(1),
  workoutType: z.string().min(1),
  durationMinutes: z.coerce.number().min(0),
  caloriesBurned: z.coerce.number().min(0),
  intensity: z.string().min(1),
  notes: z.string().optional(),
});

const sleepSchema = z.object({
  startUtc: z.string().min(1),
  endUtc: z.string().min(1),
  sleepQualityScore: z.coerce.number().min(0).max(100),
  notes: z.string().optional(),
});

export default function DashboardPage() {
  const { token, user, loading, logout } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState<string>("overview");

  useEffect(() => {
    if (!loading && !token) {
      router.replace("/login");
    }
  }, [loading, token, router]);

  const summaryQuery = useQuery({
    queryKey: ["summary"],
    queryFn: async () => (await api.get<SummaryResponse>("/api/dashboard/summary")).data,
    enabled: !!token,
  });

  const mealsQuery = useQuery({
    queryKey: ["meals"],
    queryFn: async () => (await api.get<MealLog[]>("/api/meals")).data,
    enabled: !!token,
  });

  const workoutsQuery = useQuery({
    queryKey: ["workouts"],
    queryFn: async () => (await api.get<WorkoutLog[]>("/api/workouts")).data,
    enabled: !!token,
  });

  const sleepQuery = useQuery({
    queryKey: ["sleep"],
    queryFn: async () => (await api.get<SleepLog[]>("/api/sleep")).data,
    enabled: !!token,
  });

  const recommendationsQuery = useQuery({
    queryKey: ["recommendations"],
    queryFn: async () => (await api.get<Recommendation[]>("/api/recommendations")).data,
    enabled: !!token,
  });

  const mealForm = useForm({
    resolver: zodResolver(mealSchema),
    defaultValues: {
      loggedAtUtc: new Date().toISOString().slice(0, 16),
      mealType: "breakfast",
      calories: 0,
      proteinGrams: 0,
      carbsGrams: 0,
      fatGrams: 0,
      description: "",
    },
  });

  const workoutForm = useForm({
    resolver: zodResolver(workoutSchema),
    defaultValues: {
      loggedAtUtc: new Date().toISOString().slice(0, 16),
      workoutType: "Strength",
      durationMinutes: 30,
      caloriesBurned: 200,
      intensity: "medium",
      notes: "",
    },
  });

  const sleepForm = useForm({
    resolver: zodResolver(sleepSchema),
    defaultValues: {
      startUtc: new Date(new Date().setHours(22, 0, 0, 0)).toISOString().slice(0, 16),
      endUtc: new Date(new Date().setHours(6, 0, 0, 0) + 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 16),
      sleepQualityScore: 80,
      notes: "",
    },
  });

  const mealMutation = useMutation({
    mutationFn: (payload: z.infer<typeof mealSchema>) => api.post("/api/meals", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meals"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      mealForm.reset();
    },
  });

  const workoutMutation = useMutation({
    mutationFn: (payload: z.infer<typeof workoutSchema>) => api.post("/api/workouts", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workouts"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      workoutForm.reset();
    },
  });

  const sleepMutation = useMutation({
    mutationFn: (payload: z.infer<typeof sleepSchema>) => api.post("/api/sleep", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sleep"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      sleepForm.reset();
    },
  });

  const recommendationMutation = useMutation({
    mutationFn: () => api.post<Recommendation>("/api/recommendations"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    },
  });

  useEffect(() => {
    if (!token) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(
        `${process.env.NEXT_PUBLIC_SIGNALR_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5100"}/hubs/dashboard`,
        { accessTokenFactory: () => token }
      )
      .withAutomaticReconnect()
      .build();

    connection.on("mealLogged", () => {
      queryClient.invalidateQueries({ queryKey: ["meals"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    });

    connection.on("workoutLogged", () => {
      queryClient.invalidateQueries({ queryKey: ["workouts"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    });

    connection.on("sleepLogged", () => {
      queryClient.invalidateQueries({ queryKey: ["sleep"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    });

    connection.on("recommendationCreated", () => {
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    });

    connection.start().catch((err) => console.error("SignalR error", err));

    return () => {
      connection.stop();
    };
  }, [token, queryClient]);

  const latestRecommendation = useMemo(() => {
    return recommendationsQuery.data?.[0];
  }, [recommendationsQuery.data]);

  const analyticsSeries = useMemo(() => {
    const bucket = new Map<
      string,
      {
        calories: number;
        workouts: number;
        sleepHours: number;
      }
    >();

    mealsQuery.data?.forEach((meal) => {
      const day = new Date(meal.loggedAtUtc).toLocaleDateString();
      const current = bucket.get(day) ?? { calories: 0, workouts: 0, sleepHours: 0 };
      current.calories += meal.calories;
      bucket.set(day, current);
    });

    workoutsQuery.data?.forEach((workout) => {
      const day = new Date(workout.loggedAtUtc).toLocaleDateString();
      const current = bucket.get(day) ?? { calories: 0, workouts: 0, sleepHours: 0 };
      current.workouts += workout.durationMinutes;
      bucket.set(day, current);
    });

    sleepQuery.data?.forEach((sleep) => {
      const day = new Date(sleep.startUtc).toLocaleDateString();
      const current = bucket.get(day) ?? { calories: 0, workouts: 0, sleepHours: 0 };
      current.sleepHours += sleep.totalHours;
      bucket.set(day, current);
    });

    const rows = Array.from(bucket.entries())
      .map(([day, value]) => ({
        day,
        calories: Number(value.calories.toFixed(1)),
        workouts: Number(value.workouts.toFixed(1)),
        sleep: Number(value.sleepHours.toFixed(1)),
      }))
      .sort(
        (a, b) => new Date(a.day).getTime() - new Date(b.day).getTime()
      );

    if (rows.length) {
      return rows.slice(-7);
    }

    const today = new Date();
    return Array.from({ length: 7 }).map((_, idx) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - idx));
      return {
        day: date.toLocaleDateString(),
        calories: 0,
        workouts: 0,
        sleep: 0,
      };
    });
  }, [mealsQuery.data, workoutsQuery.data, sleepQuery.data]);

  const tableRows = useMemo<ActivityRow[]>(() => {
    const rows: ActivityRow[] = [];

    mealsQuery.data?.forEach((meal) => {
      rows.push({
        id: meal.id,
        category: "Meal",
        headline: `${meal.mealType} • ${meal.calories} kcal`,
        impact: `${meal.proteinGrams}g protein | ${meal.carbsGrams}g carbs | ${meal.fatGrams}g fat`,
        timestamp: new Date(meal.loggedAtUtc).toLocaleString(),
        dateIso: meal.loggedAtUtc,
      });
    });

    workoutsQuery.data?.forEach((workout) => {
      rows.push({
        id: workout.id,
        category: "Workout",
        headline: `${workout.workoutType} • ${workout.durationMinutes} min`,
        impact: `${workout.caloriesBurned} kcal • ${workout.intensity} intensity`,
        timestamp: new Date(workout.loggedAtUtc).toLocaleString(),
        dateIso: workout.loggedAtUtc,
      });
    });

    sleepQuery.data?.forEach((session) => {
      rows.push({
        id: session.id,
        category: "Sleep",
        headline: `${session.totalHours.toFixed(1)} hrs`,
        impact: `Quality score ${session.sleepQualityScore}${session.notes ? ` • ${session.notes}` : ""}`,
        timestamp: `${new Date(session.startUtc).toLocaleString()} → ${new Date(
          session.endUtc
        ).toLocaleString()}`,
        dateIso: session.startUtc,
      });
    });

    return rows.sort((a, b) => new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime());
  }, [mealsQuery.data, workoutsQuery.data, sleepQuery.data]);

  const tableColumns = useMemo<ColumnDef<ActivityRow>[]>(
    () => [
      {
        header: "Type",
        accessorKey: "category",
        cell: ({ getValue }) => (
          <Chip
            label={getValue<string>()}
            size="small"
            color={getValue<string>() === "Meal" ? "primary" : getValue<string>() === "Workout" ? "secondary" : "default"}
            variant="outlined"
          />
        ),
      },
      {
        header: "Details",
        accessorKey: "headline",
      },
      {
        header: "Impact",
        accessorKey: "impact",
      },
      {
        header: "Logged at",
        accessorKey: "timestamp",
      },
    ],
    []
  );

  const tableInstance = useReactTable({
    data: tableRows,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  const navItems = useMemo(
    () =>
      [
        {
          key: "overview",
          label: "Dashboard",
          icon: <SpaceDashboardRoundedIcon fontSize="small" />,
          sectionId: "overview",
        },
        {
          key: "analytics",
          label: "Analytics",
          icon: <QueryStatsRoundedIcon fontSize="small" />,
          sectionId: "analytics",
        },
        {
          key: "table",
          label: "Data Flow",
          icon: <TableChartRoundedIcon fontSize="small" />,
          sectionId: "data-table",
        },
        ...(user?.role === "admin"
          ? [
              {
                key: "admin",
                label: "Admin Panel",
                icon: <SecurityRoundedIcon fontSize="small" />,
                href: "/admin",
              },
            ]
          : []),
      ],
    [user?.role]
  );

  const handleNavigate = (item: (typeof navItems)[number]) => {
    if (item.sectionId) {
      const section = document.getElementById(item.sectionId);
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveSection(item.sectionId);
      }
      return;
    }

    if (item.href) {
      router.push(item.href);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "background.default",
          color: "text.secondary",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Dashboard load ho raha hai...
      </Box>
    );
  }

  if (!token) {
    return null;
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        component={motion.aside}
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        sx={{
          width: 260,
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          gap: 4,
          px: 3,
          py: 6,
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          bgcolor: "background.paper",
          borderRight: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack spacing={2} alignItems="flex-start">
          <Typography variant="h6" fontWeight={600} color="primary.light">
            Health & Fitness Pro
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: "primary.main" }}>{user?.fullName?.[0] ?? "U"}</Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {user?.fullName || "Champion"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        <Divider flexItem sx={{ borderColor: "divider" }} />

        <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {navItems.map((item) => (
            <MotionListItemButton
              key={item.key}
              layout
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              selected={activeSection === item.sectionId || false}
              onClick={() => handleNavigate(item)}
              sx={{
                borderRadius: 2,
                bgcolor: activeSection === item.sectionId ? "primary.main" : "transparent",
                color:
                  activeSection === item.sectionId ? "grey.900" : "text.secondary",
                "&.Mui-selected": {
                  bgcolor: "primary.main",
                  color: "grey.900",
                  "& .MuiListItemIcon-root": { color: "grey.900" },
                },
                "& .MuiListItemIcon-root": {
                  color:
                    activeSection === item.sectionId ? "grey.900" : "text.secondary",
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </MotionListItemButton>
          ))}
        </List>

        <Divider flexItem sx={{ borderColor: "divider", mt: "auto" }} />
        <Tooltip title="Logout">
          <Button
            onClick={logout}
            startIcon={<LogoutRoundedIcon />}
            sx={{
              mt: 2,
              borderRadius: 2,
              bgcolor: "primary.light",
              color: "grey.900",
              fontWeight: 600,
              "&:hover": {
                bgcolor: "primary.main",
                color: "grey.900",
              },
            }}
            fullWidth
          >
            Logout
          </Button>
        </Tooltip>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: { md: 32 },
          px: { xs: 3, md: 6 },
          py: { xs: 6, md: 8 },
        }}
      >
        <Stack spacing={6}>
          <Box id="overview">
            <Stack direction={{ xs: "column", md: "row" }} spacing={3} justifyContent="space-between">
              <Box>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                  Salaam {user?.fullName || "Champion"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Real-time metrics, AI recommendations, aur saari tracking details ek jagah par.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label={`Role: ${user?.role ?? "user"}`} color="primary" variant="outlined" />
              </Stack>
            </Stack>

            <Box
              sx={{
                mt: 1,
                display: "grid",
                gap: 3,
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(4, minmax(0, 1fr))",
                },
              }}
            >
              {[
                {
                  title: "Calories this week",
                  value: summaryQuery.data?.totalCalories ?? 0,
                  suffix: "kcal",
                  icon: <LocalFireDepartmentOutlinedIcon fontSize="large" />,
                },
                {
                  title: "Workout sessions",
                  value: summaryQuery.data?.totalWorkouts ?? 0,
                  suffix: "sessions",
                  icon: <FitnessCenterOutlinedIcon fontSize="large" />,
                },
                {
                  title: "Total workout minutes",
                  value: summaryQuery.data?.totalWorkoutMinutes ?? 0,
                  suffix: "min",
                  icon: <TimerOutlinedIcon fontSize="large" />,
                },
                {
                  title: "Sleep hours",
                  value: (summaryQuery.data?.totalSleepHours ?? 0).toFixed(1),
                  suffix: "hrs",
                  icon: <HotelOutlinedIcon fontSize="large" />,
                },
              ].map((card, index) => (
                <MotionPaper
                  key={card.title}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ y: -6, boxShadow: 12 }}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "divider",
                    minHeight: 140,
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: 3,
                        bgcolor: "primary.main",
                        color: "grey.900",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {card.icon}
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {card.title}
                      </Typography>
                      <Typography variant="h5" fontWeight={700}>
                        {card.value}
                        <Typography component="span" variant="subtitle2" color="text.secondary" sx={{ ml: 0.5 }}>
                          {card.suffix}
                        </Typography>
                      </Typography>
                    </Box>
                  </Stack>
                </MotionPaper>
              ))}
            </Box>
          </Box>

          <Box
            id="analytics"
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.6fr) minmax(0, 1fr)" },
            }}
          >
            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              sx={{
                p: 3,
                borderRadius: 4,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Performance analytics
                </Typography>
                <Chip label="Last 7 entries" size="small" color="primary" variant="outlined" />
              </Stack>
              <DynamicLineChart
                height={320}
                series={[
                  {
                    data: analyticsSeries.map((row) => row.calories),
                    label: "Calories",
                    color: "#22d3ee",
                  },
                  {
                    data: analyticsSeries.map((row) => row.workouts),
                    label: "Workout minutes",
                    color: "#a855f7",
                  },
                  {
                    data: analyticsSeries.map((row) => row.sleep),
                    label: "Sleep hours",
                    color: "#38bdf8",
                  },
                ]}
                xAxis={[{ scaleType: "point", data: analyticsSeries.map((row) => row.day) }]}
                margin={{ left: 50, right: 20, top: 20, bottom: 30 }}
              />
            </MotionPaper>

            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              sx={{
                p: 3,
                borderRadius: 4,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  AI recommendations
                </Typography>
                <Chip label="Personal coach" size="small" color="secondary" variant="outlined" />
              </Stack>
              <Button
                onClick={() => recommendationMutation.mutate()}
                variant="contained"
                size="small"
                sx={{ borderRadius: 3, fontWeight: 600 }}
                disabled={recommendationMutation.isPending}
                startIcon={<QueryStatsRoundedIcon fontSize="small" />}
              >
                {recommendationMutation.isPending ? "Generating..." : "Refresh"}
              </Button>

              {latestRecommendation ? (
                <Stack spacing={2} mt={3}>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(latestRecommendation.createdAtUtc).toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={600}>
                    Daily calorie target: {latestRecommendation.calorieTarget} kcal
                  </Typography>
                  <Divider sx={{ borderColor: "divider" }} />
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Recommended workouts
                    </Typography>
                    <Stack spacing={1}>
                      {latestRecommendation.workouts.map((item) => (
                        <Chip key={item} label={item} icon={<DirectionsRunOutlinedIcon />} variant="outlined" />
                      ))}
                    </Stack>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Nutrition focus
                    </Typography>
                    <Stack spacing={1}>
                      {latestRecommendation.nutritionTips.map((item) => (
                        <Chip key={item} label={item} icon={<RestaurantMenuOutlinedIcon />} variant="outlined" />
                      ))}
                    </Stack>
                  </Box>
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary" mt={3}>
                  Abhi tak koi recommendation generate nahin hui. Refresh button dabayen.
                </Typography>
              )}
            </MotionPaper>
          </Box>

          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
            }}
          >
            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              sx={{ p: 3, borderRadius: 4, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Log a meal
                </Typography>
              </Stack>
              <Stack
                component="form"
                spacing={2}
                onSubmit={mealForm.handleSubmit((values) => mealMutation.mutate(values))}
              >
                <TextField
                  label="Date & time"
                  type="datetime-local"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  {...mealForm.register("loggedAtUtc")}
                />
                <TextField
                  label="Meal type"
                  select
                  fullWidth
                  size="small"
                  defaultValue={mealForm.getValues("mealType")}
                  {...mealForm.register("mealType")}
                >
                  <MenuItem value="breakfast">Breakfast</MenuItem>
                  <MenuItem value="lunch">Lunch</MenuItem>
                  <MenuItem value="dinner">Dinner</MenuItem>
                  <MenuItem value="snack">Snack</MenuItem>
                </TextField>
                <TextField
                  label="Calories"
                  type="number"
                  size="small"
                  {...mealForm.register("calories")}
                />
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="Protein (g)"
                    type="number"
                    size="small"
                    fullWidth
                    {...mealForm.register("proteinGrams")}
                  />
                  <TextField
                    label="Carbs (g)"
                    type="number"
                    size="small"
                    fullWidth
                    {...mealForm.register("carbsGrams")}
                  />
                </Stack>
                <TextField
                  label="Fat (g)"
                  type="number"
                  size="small"
                  {...mealForm.register("fatGrams")}
                />
                <TextField
                  label="Notes"
                  multiline
                  rows={2}
                  size="small"
                  placeholder="Meal details yahan likhein"
                  {...mealForm.register("description")}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={mealMutation.isPending}
                  sx={{ borderRadius: 3, fontWeight: 600 }}
                >
                  {mealMutation.isPending ? "Saving..." : "Save meal"}
                </Button>
              </Stack>
            </MotionPaper>

            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              sx={{ p: 3, borderRadius: 4, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Log a workout
                </Typography>
              </Stack>
              <Stack
                component="form"
                spacing={2}
                onSubmit={workoutForm.handleSubmit((values) => workoutMutation.mutate(values))}
              >
                <TextField
                  label="Date & time"
                  type="datetime-local"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  {...workoutForm.register("loggedAtUtc")}
                />
                <TextField
                  label="Workout type"
                  size="small"
                  {...workoutForm.register("workoutType")}
                />
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="Duration (min)"
                    type="number"
                    size="small"
                    fullWidth
                    {...workoutForm.register("durationMinutes")}
                  />
                  <TextField
                    label="Calories burned"
                    type="number"
                    size="small"
                    fullWidth
                    {...workoutForm.register("caloriesBurned")}
                  />
                </Stack>
                <TextField
                  label="Intensity"
                  select
                  size="small"
                  defaultValue={workoutForm.getValues("intensity")}
                  {...workoutForm.register("intensity")}
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </TextField>
                <TextField
                  label="Notes"
                  multiline
                  rows={2}
                  size="small"
                  placeholder="Workout highlights"
                  {...workoutForm.register("notes")}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={workoutMutation.isPending}
                  sx={{ borderRadius: 3, fontWeight: 600 }}
                >
                  {workoutMutation.isPending ? "Saving..." : "Save workout"}
                </Button>
              </Stack>
            </MotionPaper>

            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              sx={{ p: 3, borderRadius: 4, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Log sleep
                </Typography>
              </Stack>
              <Stack
                component="form"
                spacing={2}
                onSubmit={sleepForm.handleSubmit((values) => sleepMutation.mutate(values))}
              >
                <TextField
                  label="Sleep start"
                  type="datetime-local"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  {...sleepForm.register("startUtc")}
                />
                <TextField
                  label="Wake time"
                  type="datetime-local"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  {...sleepForm.register("endUtc")}
                />
                <TextField
                  label="Sleep quality (%)"
                  type="number"
                  size="small"
                  {...sleepForm.register("sleepQualityScore")}
                />
                <TextField
                  label="Notes"
                  multiline
                  rows={2}
                  size="small"
                  placeholder="Sleep details"
                  {...sleepForm.register("notes")}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={sleepMutation.isPending}
                  sx={{ borderRadius: 3, fontWeight: 600 }}
                >
                  {sleepMutation.isPending ? "Saving..." : "Save sleep"}
                </Button>
              </Stack>
            </MotionPaper>
          </Box>

          <Box
            id="data-table"
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
            }}
          >
            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              sx={{ p: 3, borderRadius: 4, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
            >
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent meals
              </Typography>
              <Stack spacing={2}>
                {(mealsQuery.data?.slice(0, 4) ?? []).map((meal) => (
                  <Paper
                    key={meal.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      bgcolor: "background.default",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600}>
                      {meal.mealType}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {meal.calories} kcal • {new Date(meal.loggedAtUtc).toLocaleString()}
                    </Typography>
                    {meal.description && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                        {meal.description}
                      </Typography>
                    )}
                  </Paper>
                ))}
                {(mealsQuery.data?.length ?? 0) === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Abhi koi meal log nahin hui.
                  </Typography>
                )}
              </Stack>
            </MotionPaper>

            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              sx={{ p: 3, borderRadius: 4, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
            >
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent workouts
              </Typography>
              <Stack spacing={2}>
                {(workoutsQuery.data?.slice(0, 4) ?? []).map((workout) => (
                  <Paper
                    key={workout.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      bgcolor: "background.default",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600}>
                      {workout.workoutType}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {workout.durationMinutes} min • {workout.caloriesBurned} kcal
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                      {new Date(workout.loggedAtUtc).toLocaleString()} • {workout.intensity} intensity
                    </Typography>
                  </Paper>
                ))}
                {(workoutsQuery.data?.length ?? 0) === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Abhi koi workout log nahin hua.
                  </Typography>
                )}
              </Stack>
            </MotionPaper>

            <MotionPaper
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              sx={{ p: 3, borderRadius: 4, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
            >
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent sleep sessions
              </Typography>
              <Stack spacing={2}>
                {(sleepQuery.data?.slice(0, 4) ?? []).map((session) => (
                  <Paper
                    key={session.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      bgcolor: "background.default",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600}>
                      {session.totalHours.toFixed(1)} hrs • Score {session.sleepQualityScore}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(session.startUtc).toLocaleString()} → {new Date(session.endUtc).toLocaleString()}
                    </Typography>
                    {session.notes && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                        {session.notes}
                      </Typography>
                    )}
                  </Paper>
                ))}
                {(sleepQuery.data?.length ?? 0) === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Abhi koi sleep data maujood nahin.
                  </Typography>
                )}
              </Stack>
            </MotionPaper>
          </Box>

          <MotionPaper
            layout
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            sx={{
              p: 3,
              borderRadius: 4,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="h6" fontWeight={600}>
                Unified data flow
              </Typography>
              <Chip label={`${tableRows.length} entries`} size="small" color="primary" variant="outlined" />
            </Stack>
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3, bgcolor: "background.default" }}>
              <Table size="small">
                <TableHead>
                  {tableInstance.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableCell key={header.id} sx={{ fontWeight: 600 }}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableHead>
                <TableBody>
                  {tableInstance.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} hover>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                  {tableInstance.getRowModel().rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ textAlign: "center", py: 4 }}>
                        Abhi tak koi activity record nahi hui.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </MotionPaper>
        </Stack>
      </Box>
    </Box>
  );
}

