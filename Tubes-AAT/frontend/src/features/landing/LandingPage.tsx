import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  MapPin,
  MessageSquare,
  Shield,
  Smartphone,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Separator } from '../../components/ui/separator';
import {
  H1,
  H2,
  H3,
  H4,
  Lead,
  P,
  Small,
  Typography,
} from '../../components/ui/typography';
import { Footer } from '../../layout/Footer';
import { cn } from '../../lib/utils';

// Image assets for the carousel
const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
];

// Mock Data
const LIVE_REPORTS = [
  {
    id: 1,
    title: 'Road Maintenance Required',
    location: 'Central District',
    status: 'In Progress',
    time: '2 mins ago',
    icon: Building2,
  },
  {
    id: 2,
    title: 'Street Light Outage',
    location: 'West Avenue',
    status: 'Resolved',
    time: '15 mins ago',
    icon: Activity,
  },
  {
    id: 3,
    title: 'Public Park Cleanup',
    location: 'North Park',
    status: 'Pending',
    time: '1 hour ago',
    icon: Users,
  },
  {
    id: 4,
    title: 'Pothole Reported',
    location: 'Main Street',
    status: 'In Progress',
    time: '2 hours ago',
    icon: Building2,
  },
];

const REVIEWS = [
  {
    name: 'Sarah J.',
    role: 'Resident',
    text: 'Finally a way to be heard. The response time was incredible!',
    rating: 5,
  },
  {
    name: 'David M.',
    role: 'Business Owner',
    text: 'Transparency at its best. I tracked my ticket every step of the way.',
    rating: 5,
  },
  {
    name: 'Dr. Aisyah',
    role: 'Community Leader',
    text: 'LaporKu has transformed how we manage neighborhood issues.',
    rating: 5,
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is LaporKu free to use?',
    a: 'Yes, LaporKu is a completely free public service provided by the local government to ensure citizen voices are heard.',
  },
  {
    q: 'Can I report anonymously?',
    a: 'Absolutely. We value your privacy. You can choose to submit reports anonymously, though creating an account helps track progress.',
  },
  {
    q: 'How long does a resolution take?',
    a: 'It depends on the complexity, but our average resolution time is under 48 hours for common issues.',
  },
];

export const LandingPage: React.FC = () => {
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIdx(prev => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      {/* Navigation */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-xl border-b border-primary/5 z-50 transition-all duration-300 supports-[backdrop-filter]:bg-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-primary to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-primary/20">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <Typography
              level="lg"
              weight="extrabold"
              className="tracking-tighter text-slate-900"
            >
              LAPOR-KU
            </Typography>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button
                variant="ghost"
                className="text-slate-600 hover:text-primary font-medium hover:bg-primary/5"
              >
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 rounded-full px-6 transition-all hover:scale-105 active:scale-95">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-20">
        {/* Dynamic Hero Section */}
        <section className="relative py-16 lg:py-32 overflow-hidden">
          {/* Background Blobs */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-400/10 rounded-full blur-[120px] animate-pulse-slow" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-400/10 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-primary/5 rounded-full blur-[100px]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8 z-10 animate-in slide-in-from-bottom-8 fade-in duration-1000">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm transition-transform hover:scale-105 cursor-default">
                  <Badge
                    variant="default"
                    className="rounded-full px-2 py-0.5 text-[10px] bg-indigo-500 hover:bg-indigo-600 border-none"
                  >
                    NEW
                  </Badge>
                  <Small className="text-slate-600 font-medium">
                    LaporKu Mobile App v2.0 is live
                  </Small>
                  <ArrowRight className="h-3 w-3 text-slate-400" />
                </div>

                <div className="space-y-4">
                  <H1 className="text-6xl sm:text-7xl lg:text-8xl tracking-tight leading-[0.9]">
                    <span className="block text-slate-900">Voice of</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-600 to-purple-600 animate-gradient-x">
                      The People.
                    </span>
                  </H1>

                  <Lead className="text-slate-600 text-xl max-w-xl leading-relaxed">
                    Bridge the gap between your community and the government.
                    Real-time reporting, verified resolutions, and radical
                    transparency.
                  </Lead>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link to="/register">
                    <Button
                      size="lg"
                      className="h-16 px-10 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-xl shadow-primary/25 w-full sm:w-auto transition-all hover:-translate-y-1"
                    >
                      <Zap className="mr-2 h-5 w-5 fill-current" />
                      Start Reporting
                    </Button>
                  </Link>
                  <div className="flex items-center gap-4 px-4">
                    <div className="flex -space-x-3">
                      {[1, 2, 3, 4].map(i => (
                        <div
                          key={i}
                          className="h-10 w-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden"
                        >
                          <img
                            src={`https://i.pravatar.cc/100?img=${i + 10}`}
                            alt="User"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center text-yellow-500">
                        <Star className="h-4 w-4 fill-current" />
                        <Star className="h-4 w-4 fill-current" />
                        <Star className="h-4 w-4 fill-current" />
                        <Star className="h-4 w-4 fill-current" />
                        <Star className="h-4 w-4 fill-current" />
                      </div>
                      <Small className="text-slate-500 font-medium">
                        Trusted by 50k+ citizens
                      </Small>
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced Carousel Frame */}
              <div className="relative isolate hidden lg:block animate-in fade-in zoom-in-95 duration-1000 delay-200">
                {/* Abstract Backdrop */}
                <div className="absolute inset-0 bg-gradient-to-tr from-primary to-purple-600 rounded-[3rem] blur-2xl opacity-20 transform rotate-6 scale-105 -z-10" />

                <div className="relative overflow-hidden rounded-[2.5rem] shadow-2xl ring-1 ring-black/5 bg-slate-900 aspect-[4/5] sm:aspect-square lg:aspect-[4/3] transform transition-transform hover:scale-[1.02] duration-500">
                  {HERO_IMAGES.map((img, idx) => (
                    <div
                      key={img}
                      className={cn(
                        'absolute inset-0 transition-all duration-1000 ease-in-out transform',
                        idx === currentImageIdx
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-110'
                      )}
                    >
                      <img
                        src={img}
                        alt="Hero"
                        className="h-full w-full object-cover opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                    </div>
                  ))}

                  {/* Glass Overlay UI */}
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30">
                            <CheckCircle2 className="h-6 w-6 text-green-400" />
                          </div>
                          <div>
                            <H4 className="text-white leading-none">
                              Issue Resolved
                            </H4>
                            <Small className="text-slate-300">Just now</Small>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-white border-white/20 border bg-white/5"
                        >
                          Verified
                        </Badge>
                      </div>
                      <P className="text-slate-200 text-sm">
                        "The potholes on 5th Avenue have been completely
                        repaired. Thank you to the Public Works department for
                        the swift action!"
                      </P>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="py-10 bg-slate-900 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-wrap justify-around items-center gap-8">
              {[
                { label: 'Total Reports', value: '15,240' },
                { label: 'Resolution Rate', value: '98.5%' },
                { label: 'Community Rating', value: '4.9/5' },
                { label: 'Avg Response', value: '< 24h' },
              ].map((stat, i) => (
                <div key={i} className="text-center min-w-[150px]">
                  <Typography
                    level="4xl"
                    weight="bold"
                    className="block text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400"
                  >
                    {stat.value}
                  </Typography>
                  <Small className="text-slate-500 uppercase tracking-widest font-bold">
                    {stat.label}
                  </Small>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-white relative">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
              <Badge
                variant="outline"
                className="border-primary/20 text-primary bg-primary/5"
              >
                FEATURES
              </Badge>
              <H2 className="text-4xl md:text-5xl font-bold text-slate-900">
                Powerful Tools for <br />
                <span className="text-primary">Modern Citizenship</span>
              </H2>
              <P className="text-slate-600 text-lg">
                Designed for speed, transparency, and ease of use. Experience
                government services like never before.
              </P>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Geo-Tagging',
                  desc: 'Automatic location detection for precise reporting.',
                  icon: MapPin,
                  color: 'text-blue-500',
                  bg: 'bg-blue-50',
                },
                {
                  title: 'Real-time Updates',
                  desc: 'Push notifications at every stage of the process.',
                  icon: Clock,
                  color: 'text-purple-500',
                  bg: 'bg-purple-50',
                },
                {
                  title: 'Visual Evidence',
                  desc: 'Upload high-res photos to support your claims.',
                  icon: Smartphone,
                  color: 'text-pink-500',
                  bg: 'bg-pink-50',
                },
                {
                  title: 'Direct Chat',
                  desc: 'Communicate directly with assigned officers.',
                  icon: MessageSquare,
                  color: 'text-indigo-500',
                  bg: 'bg-indigo-50',
                },
                {
                  title: 'Public Dashboard',
                  desc: 'View all community reports on an interactive map.',
                  icon: Globe,
                  color: 'text-emerald-500',
                  bg: 'bg-emerald-50',
                },
                {
                  title: 'Secure Identity',
                  desc: 'Bank-grade encryption for your personal data.',
                  icon: Shield,
                  color: 'text-orange-500',
                  bg: 'bg-orange-50',
                },
              ].map((item, i) => (
                <Card
                  key={i}
                  className="group border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300"
                >
                  <CardContent className="p-8">
                    <div
                      className={cn(
                        'w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110',
                        item.bg
                      )}
                    >
                      <item.icon className={cn('h-7 w-7', item.color)} />
                    </div>
                    <H3 className="mb-3 font-bold group-hover:text-primary transition-colors">
                      {item.title}
                    </H3>
                    <P className="text-slate-500 leading-relaxed text-sm">
                      {item.desc}
                    </P>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Live Feed Section */}
        <section className="py-24 bg-slate-50 border-y border-slate-200 border relative overflow-hidden">
          {/* Decorative Grid */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col lg:flex-row gap-16">
              <div className="lg:w-1/3 space-y-6">
                <H2>Live Activity Feed</H2>
                <P className="text-slate-600">
                  Transparency in action. Watch reports as they are submitted
                  and resolved in real-time.
                </P>
                <div className="p-6 bg-white rounded-2xl shadow-lg border border-slate-100">
                  <div className="space-y-4">
                    <div>
                      <Small className="text-slate-400 uppercase font-bold text-[10px]">
                        CURRENTLY ACTIVE
                      </Small>
                      <Typography
                        level="3xl"
                        weight="bold"
                        className="text-slate-900"
                      >
                        842
                      </Typography>
                    </div>
                    <Separator />
                    <div>
                      <Small className="text-slate-400 uppercase font-bold text-[10px]">
                        RESOLVED TODAY
                      </Small>
                      <Typography
                        level="3xl"
                        weight="bold"
                        className="text-emerald-600"
                      >
                        128
                      </Typography>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:w-2/3 grid gap-4">
                {LIVE_REPORTS.map(report => (
                  <div
                    key={report.id}
                    className="bg-white p-4 rounded-xl flex items-center gap-4 shadow-sm border border-slate-100 animate-in slide-in-from-right-4 fade-in duration-500"
                  >
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                      <report.icon size={20} />
                    </div>
                    <div className="flex-1">
                      <H4 className="text-sm font-bold">{report.title}</H4>
                      <Small className="text-slate-500">
                        {report.location} • {report.time}
                      </Small>
                    </div>
                    <Badge
                      variant={
                        report.status === 'Resolved' ? 'default' : 'outline'
                      }
                      className={
                        report.status === 'Resolved'
                          ? 'bg-emerald-500 hover:bg-emerald-600'
                          : 'text-slate-600'
                      }
                    >
                      {report.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQs Accordion */}
        <section className="py-24 bg-white">
          <div className="max-w-3xl mx-auto px-4">
            <div className="text-center mb-16">
              <H2>Frequently Asked Questions</H2>
            </div>
            <div className="space-y-4">
              {FAQ_ITEMS.map((item, i) => (
                <div
                  key={i}
                  className="border border-slate-200 rounded-xl overflow-hidden transition-all hover:border-primary/30"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-6 text-left bg-white hover:bg-slate-50 transition-colors"
                  >
                    <H4 className="text-slate-900">{item.q}</H4>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 text-slate-400 transition-transform duration-300',
                        openFaq === i && 'rotate-180 text-primary'
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      'overflow-hidden transition-all duration-300 ease-in-out bg-slate-50/50',
                      openFaq === i
                        ? 'max-h-48 opacity-100'
                        : 'max-h-0 opacity-0'
                    )}
                  >
                    <P className="p-6 pt-0 text-slate-600">{item.a}</P>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto relative rounded-[3rem] bg-gradient-to-r from-primary to-indigo-700 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
            <div className="relative z-10 px-6 py-24 text-center">
              <H2 className="text-white mb-6 text-center">
                Ready to join the movement?
              </H2>
              <P className="text-blue-100 text-xl max-w-2xl mx-auto mb-10">
                Create your account today and start shaping the future of your
                city. It takes less than 2 minutes.
              </P>
              <Link to="/register">
                <Button
                  size="lg"
                  className="h-16 px-12 text-lg bg-white text-primary hover:bg-blue-50 font-bold rounded-full shadow-xl"
                >
                  Get Started Now
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <Footer />
      </main>
    </div>
  );
};
