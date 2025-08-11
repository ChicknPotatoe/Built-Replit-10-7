import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Calculator, 
  Clock, 
  DollarSign,
  Building2,
  Package,
  AlertTriangle,
  Info,
  Calendar,
  Plus,
  Minus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface MakerspaceCostCalculatorProps {
  makerspace: any;
  projectId?: string;
  estimatedHours?: number;
  onCostCalculated?: (costBreakdown: any) => void;
}

interface CostBreakdown {
  baseCost: number;
  hourlyRate: number;
  totalHours: number;
  storageCost: number;
  additionalFees: number;
  totalCost: number;
  dailyBreakdown?: Array<{
    date: string;
    hours: number;
    cost: number;
  }>;
}

export function MakerspaceCostCalculator({ 
  makerspace, 
  projectId, 
  estimatedHours = 0,
  onCostCalculated 
}: MakerspaceCostCalculatorProps) {
  const [hours, setHours] = useState(estimatedHours);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [needsStorage, setNeedsStorage] = useState(false);
  const [storageDays, setStorageDays] = useState(0);
  const [spacesUsed, setSpacesUsed] = useState<string[]>(['woodshop']);
  const [equipmentUsed, setEquipmentUsed] = useState<string[]>([]);
  const [membershipDiscount, setMembershipDiscount] = useState(false);
  const [notes, setNotes] = useState('');

  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown | null>(null);

  const { toast } = useToast();

  // Available spaces and equipment options
  const availableSpaces = [
    'woodshop',
    'cnc_room',
    'assembly_area',
    'finishing_room',
    'storage_area',
    'material_prep',
    'design_station'
  ];

  const availableEquipment = [
    'table_saw',
    'band_saw',
    'jointer',
    'planer',
    'cnc_router',
    'laser_cutter',
    'dust_collection',
    'welding_station',
    'drill_press',
    'sanders'
  ];

  useEffect(() => {
    calculateCosts();
  }, [hours, needsStorage, storageDays, spacesUsed, equipmentUsed, membershipDiscount, startDate, endDate]);

  const calculateCosts = () => {
    if (!makerspace || hours <= 0) {
      setCostBreakdown(null);
      return;
    }

    // Base hourly rate (use custom rate if member, otherwise standard rate)
    let hourlyRate = makerspace.hourlyRate || 25; // Default $25/hour
    
    // Apply membership discount
    if (membershipDiscount && makerspace.monthlyCostMin) {
      hourlyRate *= 0.8; // 20% discount for members
    }

    // Calculate base cost
    const baseCost = hours * hourlyRate;

    // Storage costs
    let storageCost = 0;
    if (needsStorage && storageDays > 0) {
      const dailyStorageRate = 5; // $5/day default
      storageCost = storageDays * dailyStorageRate;
    }

    // Additional fees based on spaces and equipment
    let additionalFees = 0;
    
    // Premium space fees
    if (spacesUsed.includes('cnc_room')) {
      additionalFees += hours * 10; // $10/hour for CNC room
    }
    if (spacesUsed.includes('finishing_room')) {
      additionalFees += hours * 5; // $5/hour for finishing room
    }

    // Equipment usage fees
    if (equipmentUsed.includes('cnc_router')) {
      additionalFees += hours * 15; // $15/hour for CNC router
    }
    if (equipmentUsed.includes('laser_cutter')) {
      additionalFees += hours * 12; // $12/hour for laser cutter
    }
    if (equipmentUsed.includes('welding_station')) {
      additionalFees += hours * 8; // $8/hour for welding
    }

    const totalCost = baseCost + storageCost + additionalFees;

    // Generate daily breakdown if dates are provided
    let dailyBreakdown: Array<{ date: string; hours: number; cost: number }> = [];
    if (startDate && endDate && hours > 0) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      
      if (daysDiff > 0) {
        const hoursPerDay = hours / daysDiff;
        const costPerDay = totalCost / daysDiff;
        
        for (let i = 0; i < daysDiff; i++) {
          const currentDate = new Date(start);
          currentDate.setDate(start.getDate() + i);
          
          dailyBreakdown.push({
            date: currentDate.toISOString().split('T')[0],
            hours: hoursPerDay,
            cost: costPerDay
          });
        }
      }
    }

    const breakdown: CostBreakdown = {
      baseCost,
      hourlyRate,
      totalHours: hours,
      storageCost,
      additionalFees,
      totalCost,
      dailyBreakdown: dailyBreakdown.length > 0 ? dailyBreakdown : undefined
    };

    setCostBreakdown(breakdown);
    onCostCalculated?.(breakdown);
  };

  const toggleSpace = (space: string) => {
    setSpacesUsed(prev => 
      prev.includes(space) 
        ? prev.filter(s => s !== space)
        : [...prev, space]
    );
  };

  const toggleEquipment = (equipment: string) => {
    setEquipmentUsed(prev => 
      prev.includes(equipment) 
        ? prev.filter(e => e !== equipment)
        : [...prev, equipment]
    );
  };

  const formatSpaceName = (space: string) => {
    return space.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatEquipmentName = (equipment: string) => {
    return equipment.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Makerspace Cost Calculator
          </CardTitle>
          <p className="text-muted-foreground">
            Calculate the total cost for using {makerspace.facilityName}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="hours">Estimated Hours</Label>
              <Input
                id="hours"
                type="number"
                step="0.5"
                min="0"
                value={hours}
                onChange={(e) => setHours(parseFloat(e.target.value) || 0)}
                placeholder="e.g., 24"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="membership-discount"
                checked={membershipDiscount}
                onCheckedChange={setMembershipDiscount}
              />
              <Label htmlFor="membership-discount">Apply Member Discount (20%)</Label>
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Spaces to Use */}
          <div>
            <Label>Spaces to Use</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
              {availableSpaces.map(space => (
                <div key={space} className="flex items-center space-x-2">
                  <Switch
                    id={`space-${space}`}
                    checked={spacesUsed.includes(space)}
                    onCheckedChange={() => toggleSpace(space)}
                  />
                  <Label htmlFor={`space-${space}`} className="text-sm">
                    {formatSpaceName(space)}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Equipment to Use */}
          <div>
            <Label>Equipment to Use</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
              {availableEquipment.map(equipment => (
                <div key={equipment} className="flex items-center space-x-2">
                  <Switch
                    id={`equipment-${equipment}`}
                    checked={equipmentUsed.includes(equipment)}
                    onCheckedChange={() => toggleEquipment(equipment)}
                  />
                  <Label htmlFor={`equipment-${equipment}`} className="text-sm">
                    {formatEquipmentName(equipment)}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Storage */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="needs-storage"
                checked={needsStorage}
                onCheckedChange={setNeedsStorage}
              />
              <Label htmlFor="needs-storage">Need Storage</Label>
            </div>
            
            {needsStorage && (
              <div>
                <Label htmlFor="storage-days">Storage Days</Label>
                <Input
                  id="storage-days"
                  type="number"
                  min="0"
                  value={storageDays}
                  onChange={(e) => setStorageDays(parseInt(e.target.value) || 0)}
                  placeholder="Number of days"
                />
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requirements or notes..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Cost Breakdown */}
      {costBreakdown && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Cost Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Base Cost ({costBreakdown.totalHours}h × ${costBreakdown.hourlyRate}/hr)</span>
                  <span>${costBreakdown.baseCost.toFixed(2)}</span>
                </div>
                
                {costBreakdown.additionalFees > 0 && (
                  <div className="flex justify-between">
                    <span>Equipment & Space Fees</span>
                    <span>${costBreakdown.additionalFees.toFixed(2)}</span>
                  </div>
                )}
                
                {costBreakdown.storageCost > 0 && (
                  <div className="flex justify-between">
                    <span>Storage ({storageDays} days)</span>
                    <span>${costBreakdown.storageCost.toFixed(2)}</span>
                  </div>
                )}
                
                <Separator />
                
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total Cost</span>
                  <span>${costBreakdown.totalCost.toFixed(2)}</span>
                </div>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Summary</h4>
                <div className="text-sm space-y-1">
                  <div>Spaces: {spacesUsed.map(formatSpaceName).join(', ')}</div>
                  {equipmentUsed.length > 0 && (
                    <div>Equipment: {equipmentUsed.map(formatEquipmentName).join(', ')}</div>
                  )}
                  {membershipDiscount && (
                    <div className="text-green-600">Member discount applied (20%)</div>
                  )}
                </div>
              </div>
            </div>

            {/* Daily Breakdown */}
            {costBreakdown.dailyBreakdown && costBreakdown.dailyBreakdown.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Daily Breakdown</h4>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {costBreakdown.dailyBreakdown.map((day, index) => (
                    <div key={index} className="flex justify-between text-sm p-2 bg-secondary/50 rounded">
                      <span>{new Date(day.date).toLocaleDateString()}</span>
                      <span>{day.hours.toFixed(1)}h - ${day.cost.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Important Notes */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-yellow-800">Important Notes:</p>
                  <ul className="list-disc list-inside text-yellow-700 mt-1 space-y-1">
                    <li>Prices are estimates based on standard rates</li>
                    <li>Actual costs may vary based on membership level and promotions</li>
                    <li>Safety training may be required before equipment use</li>
                    <li>Contact the makerspace directly to confirm availability and rates</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}