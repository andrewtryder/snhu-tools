"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DynamicDegreeMapGraph } from "@/components/graph/DynamicDegreeMapGraph";
import { ProgramCourseInventory } from "@/components/programs/ProgramCourseInventory";
import type { CourseNodeData, PrerequisiteEdgeData } from "@/types/program";
import { Button } from "@/components/ui/Button";
import { ListIcon, MapIcon } from "lucide-react";

type ViewMode = "map" | "list";

export function ProgramMapView({
  nodesData,
  edgesData,
  programTitle,
  catalogYear,
  sourceName,
  courseDescriptions,
}: {
  nodesData: CourseNodeData[];
  edgesData: PrerequisiteEdgeData[];
  programTitle: string;
  catalogYear?: string;
  sourceName?: string;
  courseDescriptions: Record<string, string>;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [focusNodeId, setFocusNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      setViewMode("list");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleFocusCourse = useCallback((code: string) => {
    const match = nodesData.find((node) => node.code.toUpperCase() === code.toUpperCase());
    if (match) {
      setViewMode("map");
      setFocusNodeId(match.id);
    }
  }, [nodesData]);

  const toggleListView = useCallback(() => {
    setViewMode((prev) => (prev === "map" ? "list" : "map"));
  }, []);

  const listCourses = useMemo(() => nodesData, [nodesData]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div
          role="tablist"
          aria-label="Program requirements view"
          className="inline-flex rounded-md border border-surface-variant bg-surface-container-low p-0.5"
        >
          <Button
            type="button"
            role="tab"
            aria-selected={viewMode === "map"}
            variant={viewMode === "map" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("map")}
          >
            <MapIcon className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Map View
          </Button>
          <Button
            type="button"
            role="tab"
            aria-selected={viewMode === "list"}
            variant={viewMode === "list" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <ListIcon className="mr-1.5 h-4 w-4" aria-hidden="true" />
            List View
          </Button>
        </div>
      </div>

      {viewMode === "list" ? (
        <ProgramCourseInventory courses={listCourses} />
      ) : (
        <DynamicDegreeMapGraph
          nodesData={nodesData}
          edgesData={edgesData}
          programTitle={programTitle}
          catalogYear={catalogYear}
          sourceName={sourceName}
          onToggleListView={toggleListView}
          courseDescriptions={courseDescriptions}
          focusNodeId={focusNodeId}
          onFocusNodeHandled={() => setFocusNodeId(null)}
          onRequestFocusCourse={handleFocusCourse}
        />
      )}
    </div>
  );
}