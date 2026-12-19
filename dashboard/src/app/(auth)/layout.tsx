import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { Heading, Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <VStack
      minHeight="100dvh"
      width="100%"
      className="relative isolate overflow-hidden bg-[#051F20]"
    >
      {/* Full-bleed atmospheric pine & topographic contour backdrop */}
      <img
        src="/images/auth-hero.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      {/* Directional pine wash for crisp contrast on left hero typography */}
      <VStack
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#051F20]/90 via-[#0B2B26]/50 to-[#051F20]/45"
      />

      {/* Balanced split grid container */}
      <main className="mx-auto grid min-h-dvh w-full max-w-[1280px] grid-cols-1 content-center gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center lg:gap-16 lg:px-16 lg:py-14">
        {/* Left column: brand mark, hero headline, subtle workspace badge */}
        <section
          aria-label="Workspace introduction"
          className="flex flex-col justify-between gap-8 lg:min-h-[560px] lg:py-2"
        >
          <HStack gap={3} vAlign="center">
            <NavIcon
              icon={<Icon icon="track:brand" />}
              className="rounded-xl bg-[#163832] text-[#DAF1DE] ring-1 ring-[#8EB69B]/35"
            />
            <Text
              weight="bold"
              size="lg"
              className="tracking-[-0.01em] text-[#DAF1DE]"
            >
              Pathline
            </Text>
          </HStack>

          <VStack gap={4} maxWidth={480} className="py-2 lg:py-0">
            <Heading
              level={1}
              className="text-[2.25rem] leading-[1.08] font-bold tracking-[-0.03em] text-[#DAF1DE] text-balance sm:text-[3.25rem]"
            >
              Every great trail starts small
            </Heading>
            <Text className="max-w-[36ch] text-[1.0625rem] leading-[1.55] text-[#8EB69B] text-pretty">
              Log in to map, verify, and publish your trail network.
            </Text>
          </VStack>

          <HStack
            gap={2}
            vAlign="center"
            paddingInline={4}
            paddingBlock={2}
            className="hidden w-fit rounded-full border border-[#8EB69B]/30 bg-[#0B2B26]/75 backdrop-blur-sm lg:inline-flex"
          >
            <Icon icon="track:live-map" size="xsm" className="text-[#8EB69B]" />
            <Text type="supporting" className="text-[#DAF1DE]">
              Trail &amp; gully mapping workspace
            </Text>
          </HStack>
        </section>

        {/* Right column: floating rounded auth card */}
        <section
          aria-label="Account access"
          className="mx-auto w-full max-w-[440px] lg:mx-0"
        >
          {children}
        </section>
      </main>
    </VStack>
  );
}
