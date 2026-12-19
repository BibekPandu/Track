import { Center } from "@astryxdesign/core/Center";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ThemeModeToggle } from "@/components/layout";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <VStack minHeight="100dvh">
      <HStack gap={4} hAlign="between" vAlign="center" paddingInline={6} paddingBlock={4}>
        <HStack gap={3} vAlign="center">
          <NavIcon icon={<Icon icon="track:brand" />} />
          <VStack gap={0}>
            <Text weight="bold" type="label">
              Track · Pathline
            </Text>
            <Text type="supporting" color="secondary">
              Trail & gully mapping workspace
            </Text>
          </VStack>
        </HStack>
        <ThemeModeToggle />
      </HStack>

      <Center axis="both" padding={6} minHeight="80dvh">
        <VStack gap={5} hAlign="center" width="100%" maxWidth={420}>
          {children}
        </VStack>
      </Center>
    </VStack>
  );
}
