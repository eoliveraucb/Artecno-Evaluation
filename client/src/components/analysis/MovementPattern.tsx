import React, { useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import * as d3 from 'd3';

interface InteractionData {
  x: number;
  y: number;
  action: string;
  time: number;
  quadrant?: string;
  pause?: number;
}

interface MovementPatternProps {
  interactionData: InteractionData[];
}

const MovementPattern: React.FC<MovementPatternProps> = ({ interactionData }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || interactionData.length < 2) return;

    const width = 300;
    const height = 200;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    // Clear existing content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const movements = interactionData.filter(d => d.action === 'drag_move' || d.action === 'drag_start');

    // Create scales
    const xScale = d3.scaleLinear()
      .domain([
        d3.min(movements, d => d.x) ?? 0,
        d3.max(movements, d => d.x) ?? 0
      ])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([
        d3.min(movements, d => d.y) ?? 0,
        d3.max(movements, d => d.y) ?? 0
      ])
      .range([0, height - margin.top - margin.bottom]);

    // Create the line generator
    const line = d3.line<InteractionData>()
      .x(d => xScale(d.x))
      .y(d => yScale(d.y))
      .curve(d3.curveCatmullRom);

    // Draw the path
    svg.append("path")
      .datum(movements)
      .attr("fill", "none")
      .attr("stroke", "rgba(255, 255, 255, 0.5)")
      .attr("stroke-width", 2)
      .attr("d", line);

    // Add start point
    svg.append("circle")
      .attr("cx", xScale(movements[0].x))
      .attr("cy", yScale(movements[0].y))
      .attr("r", 4)
      .attr("fill", "#4CAF50");

    // Add end point
    svg.append("circle")
      .attr("cx", xScale(movements[movements.length - 1].x))
      .attr("cy", yScale(movements[movements.length - 1].y))
      .attr("r", 4)
      .attr("fill", "#F44336");

  }, [interactionData]);

  return (
    <Card className="bg-gray-800/50 border-gray-700">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">Movement Pattern</h3>
        <div className="flex justify-center">
          <svg ref={svgRef} className="w-full max-w-[300px]" />
        </div>
        <div className="flex justify-center gap-6 mt-2 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>Start</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span>End</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MovementPattern;