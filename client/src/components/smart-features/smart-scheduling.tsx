import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  User, 
  CheckCircle, 
  AlertCircle,
  Truck,
  Video,
  Phone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  type: 'consultation' | 'delivery' | 'progress_check';
  available: boolean;
  builderAvailable?: boolean;
  weatherSuitable?: boolean;
}

interface WeatherData {
  suitable: boolean;
  condition?: string;
}

interface SmartSchedulingProps {
  orderId: string;
  builderId: number;
  currentUserId: string;
  schedulingType: 'consultation' | 'delivery' | 'progress_check';
}

export function SmartScheduling({ 
  orderId, 
  builderId, 
  currentUserId,
  schedulingType 
}: SmartSchedulingProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'in_person' | 'video' | 'phone'>('in_person');
  const [isLoading, setIsLoading] = useState(false);
  
  const { toast } = useToast();

  // Fetch available time slots for the selected date
  const { data: availableSlots } = useQuery<TimeSlot[]>({
    queryKey: ['/api/scheduling/slots', builderId, selectedDate?.toISOString().split('T')[0]],
    enabled: !!selectedDate,
  });

  // Get weather data for delivery scheduling
  const { data: weatherData } = useQuery<WeatherData>({
    queryKey: ['/api/weather', selectedDate?.toISOString().split('T')[0]],
    enabled: schedulingType === 'delivery' && !!selectedDate,
  });

  const scheduleAppointmentMutation = useMutation({
    mutationFn: async (appointmentData: any) => {
      const response = await apiRequest('POST', '/api/appointments', appointmentData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Appointment scheduled",
        description: `${schedulingType} scheduled for ${new Date(data.scheduledTime).toLocaleDateString()}`
      });
    },
    onError: (error) => {
      toast({
        title: "Scheduling failed",
        description: "Please try a different time slot",
        variant: "destructive"
      });
    }
  });

  const getSchedulingTitle = () => {
    switch (schedulingType) {
      case 'consultation': return 'Schedule Consultation';
      case 'delivery': return 'Schedule Delivery';
      case 'progress_check': return 'Schedule Progress Check';
      default: return 'Schedule Appointment';
    }
  };

  const getSchedulingIcon = () => {
    switch (schedulingType) {
      case 'consultation': return <User className="w-5 h-5" />;
      case 'delivery': return <Truck className="w-5 h-5" />;
      case 'progress_check': return <CheckCircle className="w-5 h-5" />;
      default: return <CalendarIcon className="w-5 h-5" />;
    }
  };

  const isDateUnavailable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Disable past dates
    if (date < today) return true;
    
    // Disable weekends for consultations (business days only)
    if (schedulingType === 'consultation') {
      const dayOfWeek = date.getDay();
      return dayOfWeek === 0 || dayOfWeek === 6;
    }
    
    return false;
  };

  const getWeatherBadge = (weather: any) => {
    if (!weather) return null;
    
    if (weather.suitable) {
      return <Badge className="bg-green-100 text-green-800">Good Weather</Badge>;
    } else {
      return <Badge variant="destructive">Weather Alert: {weather.condition}</Badge>;
    }
  };

  const scheduleAppointment = () => {
    if (!selectedTimeSlot || !selectedDate) {
      toast({
        title: "Please select a time slot",
        description: "Choose an available time before scheduling",
        variant: "destructive"
      });
      return;
    }

    const appointmentData = {
      orderId,
      builderId,
      type: schedulingType,
      scheduledDate: selectedDate.toISOString().split('T')[0],
      startTime: selectedTimeSlot.startTime,
      endTime: selectedTimeSlot.endTime,
      method: selectedMethod,
      notes: `Auto-scheduled ${schedulingType} via smart scheduling system`
    };

    scheduleAppointmentMutation.mutate(appointmentData);
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getSchedulingIcon()}
          {getSchedulingTitle()}
        </CardTitle>
        <div className="text-sm text-muted-foreground">
          AI-powered scheduling considers builder availability, weather conditions, and optimal timing
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Date Selection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3">Select Date</h4>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={isDateUnavailable}
              className="rounded-md border"
            />
          </div>

          {/* Time Slots */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium">Available Times</h4>
              {schedulingType === 'delivery' && weatherData && (
                getWeatherBadge(weatherData)
              )}
            </div>

            {selectedDate ? (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {availableSlots && availableSlots.length > 0 ? (
                  availableSlots.map((slot: TimeSlot) => (
                    <Card
                      key={slot.id}
                      className={`cursor-pointer transition-all ${
                        selectedTimeSlot?.id === slot.id
                          ? 'border-primary bg-primary/10'
                          : slot.available
                          ? 'hover:border-primary/50'
                          : 'opacity-50 cursor-not-allowed'
                      }`}
                      onClick={() => slot.available && setSelectedTimeSlot(slot)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span className="font-medium">
                              {slot.startTime} - {slot.endTime}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {slot.builderAvailable && (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            )}
                            {schedulingType === 'delivery' && slot.weatherSuitable && (
                              <Badge variant="secondary" className="text-xs">
                                Good Weather
                              </Badge>
                            )}
                            {!slot.available && (
                              <Badge variant="secondary">Unavailable</Badge>
                            )}
                          </div>
                        </div>
                        
                        {slot.available && (
                          <div className="mt-2 text-xs text-muted-foreground">
                            {schedulingType === 'consultation' && 'Optimal time for detailed discussion'}
                            {schedulingType === 'delivery' && 'Weather-suitable delivery window'}
                            {schedulingType === 'progress_check' && 'Builder available for progress review'}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <CalendarIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No available slots for this date</p>
                    <p className="text-sm">Try selecting a different date</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select a date to see available times</p>
              </div>
            )}
          </div>
        </div>

        {/* Meeting Method Selection */}
        {schedulingType === 'consultation' && (
          <div>
            <h4 className="font-medium mb-3">Meeting Method</h4>
            <div className="grid grid-cols-3 gap-3">
              <Card
                className={`cursor-pointer transition-all ${
                  selectedMethod === 'in_person'
                    ? 'border-primary bg-primary/10'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => setSelectedMethod('in_person')}
              >
                <CardContent className="p-4 text-center">
                  <MapPin className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">In Person</div>
                  <div className="text-xs text-muted-foreground">At project site</div>
                </CardContent>
              </Card>

              <Card
                className={`cursor-pointer transition-all ${
                  selectedMethod === 'video'
                    ? 'border-primary bg-primary/10'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => setSelectedMethod('video')}
              >
                <CardContent className="p-4 text-center">
                  <Video className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">Video Call</div>
                  <div className="text-xs text-muted-foreground">Online meeting</div>
                </CardContent>
              </Card>

              <Card
                className={`cursor-pointer transition-all ${
                  selectedMethod === 'phone'
                    ? 'border-primary bg-primary/10'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => setSelectedMethod('phone')}
              >
                <CardContent className="p-4 text-center">
                  <Phone className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">Phone Call</div>
                  <div className="text-xs text-muted-foreground">Voice only</div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Smart Recommendations */}
        {selectedDate && availableSlots && availableSlots.length > 0 && (
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Smart Recommendations
                </h5>
                <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  {schedulingType === 'consultation' && (
                    <>
                      <p>• Morning slots (9-11 AM) typically have better builder focus</p>
                      <p>• Tuesday-Thursday are optimal for detailed discussions</p>
                    </>
                  )}
                  {schedulingType === 'delivery' && (
                    <>
                      <p>• Clear weather forecast for next 3 days</p>
                      <p>• Morning deliveries have fewer traffic delays</p>
                      <p>• Avoid scheduling during predicted rain/snow</p>
                    </>
                  )}
                  {schedulingType === 'progress_check' && (
                    <>
                      <p>• Mid-week visits capture most progress</p>
                      <p>• Afternoon slots allow viewing completed morning work</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Schedule Button */}
        <div className="flex items-center gap-3">
          <Button
            onClick={scheduleAppointment}
            disabled={!selectedTimeSlot || scheduleAppointmentMutation.isPending}
            className="flex-1"
            data-testid="button-schedule-appointment"
          >
            {scheduleAppointmentMutation.isPending ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                Scheduling...
              </>
            ) : (
              <>
                <CalendarIcon className="w-4 h-4 mr-2" />
                Schedule {schedulingType}
              </>
            )}
          </Button>

          <Button variant="outline" onClick={() => {
            setSelectedDate(undefined);
            setSelectedTimeSlot(null);
          }}>
            Clear Selection
          </Button>
        </div>

        {/* Confirmation Details */}
        {selectedTimeSlot && selectedDate && (
          <div className="bg-muted p-4 rounded-lg">
            <h5 className="font-medium mb-2">Appointment Summary</h5>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Date:</span>
                <p className="font-medium">{selectedDate.toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Time:</span>
                <p className="font-medium">{selectedTimeSlot.startTime} - {selectedTimeSlot.endTime}</p>
              </div>
              {schedulingType === 'consultation' && (
                <div>
                  <span className="text-muted-foreground">Method:</span>
                  <p className="font-medium capitalize">{selectedMethod.replace('_', ' ')}</p>
                </div>
              )}
              <div>
                <span className="text-muted-foreground">Type:</span>
                <p className="font-medium capitalize">{schedulingType.replace('_', ' ')}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}