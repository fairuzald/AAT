import { Facebook, Linkedin, Twitter } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Separator } from '../components/ui/separator';
import { H3, H4, P, Typography } from '../components/ui/typography';

export const Footer = () => {
  return (
    <footer className="w-full bg-[#0A075F]/90 text-white pt-20 pb-8 px-4 md:px-16">
      <div className="container mx-auto flex flex-col lg:flex-row justify-between gap-12 mb-16">
        {/* Brand Column */}
        <div className="lg:w-1/3">
          <H3 className="mb-6 font-poppins text-white">LAPOR-KU</H3>
          <P
            className="text-gray-200 leading-relaxed mb-8 max-w-sm font-poppins"
            level="sm"
          >
            LAPOR-KU is a citizen reporting platform that empowers you to voice
            your concerns and contribute to a better, more transparent city
            administration.
          </P>
          <div className="flex gap-4">
            <a
              href="#"
              className="w-10 h-10 bg-[#3B5998] rounded-full flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            >
              <Facebook className="w-5 h-5 text-white" />
            </a>
            <a
              href="#"
              className="w-10 h-10 bg-[#55ACEE] rounded-full flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            >
              <Twitter className="w-5 h-5 text-white" />
            </a>
            <a
              href="#"
              className="w-10 h-10 bg-[#007AB9] rounded-full flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            >
              <Linkedin className="w-5 h-5 text-white" />
            </a>
          </div>
        </div>

        {/* Links Columns */}
        <div className="flex-1 flex flex-col md:flex-row gap-12 lg:justify-center">
          <div>
            <H4 className="mb-6 uppercase tracking-wide font-poppins text-white">
              Features
            </H4>
            <ul className="space-y-4 text-gray-200">
              {[
                'Report Issue',
                'Track Status',
                'Public Reports',
                'Statistics',
              ].map(item => (
                <li
                  key={item}
                  className="hover:text-[#F5167E] cursor-pointer transition-colors"
                >
                  <Typography level="sm" className="font-poppins text-inherit">
                    {item}
                  </Typography>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <H4 className="mb-6 uppercase tracking-wide font-poppins text-white">
              Support
            </H4>
            <ul className="space-y-4 text-gray-200">
              {[
                'About Us',
                'Contact',
                'Privacy Policy',
                'Terms of Service',
              ].map(item => (
                <li
                  key={item}
                  className="hover:text-[#F5167E] cursor-pointer transition-colors"
                >
                  <Typography level="sm" className="font-poppins text-inherit">
                    {item}
                  </Typography>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Subscribe */}
        <div className="lg:w-1/3">
          <H4 className="mb-6 uppercase tracking-wide font-poppins text-white">
            Stay Updated
          </H4>
          <P className="text-gray-200 mb-6 font-poppins" level="sm">
            Join our mailing list to stay updated with the latest news and
            announcements from your city.
          </P>

          <div className="relative max-w-md">
            <Input
              className="h-14 pl-6 pr-40 font-poppins text-black rounded-full bg-white border-none"
              placeholder="Enter your email address.."
            />
            <Button className="absolute right-1.5 top-1.5 bottom-1.5 px-6 font-bold h-auto uppercase tracking-wide text-xs font-poppins rounded-full bg-[#F5167E] hover:bg-[#D90B68] text-white">
              Subscribe Now
            </Button>
          </div>
        </div>
      </div>

      <Separator className="bg-[#4C4D8B] mb-8 opacity-50" />

      <div className="text-center text-gray-300">
        <Typography level="sm" className="font-poppins text-inherit">
          Copyright © {new Date().getFullYear()} LAPOR-KU
        </Typography>
      </div>
    </footer>
  );
};
