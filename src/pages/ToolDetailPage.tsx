/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Star, Users, Clock, ArrowRight, ArrowLeft, BookOpen, Lightbulb, 
  HelpCircle, ChevronDown, ChevronUp, Share2, Check, Cpu, Binary,
  Calculator, CheckCircle2, Compass, Layers, ExternalLink, Zap
} from 'lucide-react';
import { ToolItem, getGameById, getCategoryById, TOOLS, getGamePath } from '../data/gamesAndTools';
import { CODES_PAGES } from '../data/codesData';
import { getQaGames } from '../data/qaData';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import ToolCard from '../components/ToolCard';
import AdLayout from '../components/ads/AdLayout';
import { getGameIcon } from '../components/GameIcons';
import { CreatorToolIcon, isCreatorTool } from '../components/CreatorToolIcon';
import type { ToolWorkedExample, ToolDeepDive, EnhancedToolFaq } from '../utils/toolSeoContent';

// Tools components
const MinecraftCircleGenerator = React.lazy(() => import('../components/tools/MinecraftCircleGenerator'));
const MinecraftSphereGenerator = React.lazy(() => import('../components/tools/MinecraftSphereGenerator'));
const MinecraftDomeGenerator = React.lazy(() => import('../components/tools/MinecraftDomeGenerator'));
const MinecraftNetherPortalCalculator = React.lazy(() => import('../components/tools/MinecraftNetherPortalCalculator'));
const MinecraftCoordinateConverter = React.lazy(() => import('../components/tools/MinecraftCoordinateConverter'));
const MinecraftDistanceCalculator = React.lazy(() => import('../components/tools/MinecraftDistanceCalculator'));
const MinecraftXpCalculator = React.lazy(() => import('../components/tools/MinecraftXpCalculator'));
const MinecraftEnchantmentCalculator = React.lazy(() => import('../components/tools/MinecraftEnchantmentCalculator'));
const MinecraftAnvilCostCalculator = React.lazy(() => import('../components/tools/MinecraftAnvilCostCalculator'));
const MinecraftStackCalculator = React.lazy(() => import('../components/tools/MinecraftStackCalculator'));
const MinecraftBeaconCalculator = React.lazy(() => import('../components/tools/MinecraftBeaconCalculator'));
const MinecraftDamageCalculator = React.lazy(() => import('../components/tools/MinecraftDamageCalculator'));
const MinecraftArmorCalculator = React.lazy(() => import('../components/tools/MinecraftArmorCalculator'));
const MinecraftRedstoneTickCalculator = React.lazy(() => import('../components/tools/MinecraftRedstoneTickCalculator'));
const MinecraftFurnaceFuelCalculator = React.lazy(() => import('../components/tools/MinecraftFurnaceFuelCalculator'));
const MinecraftOvalGenerator = React.lazy(() => import('../components/tools/MinecraftOvalGenerator'));
const MinecraftSlimeChunkFinder = React.lazy(() => import('../components/tools/MinecraftSlimeChunkFinder'));
const MinecraftBannerDesigner = React.lazy(() => import('../components/tools/MinecraftBannerDesigner'));
const MinecraftStrongholdFinder = React.lazy(() => import('../components/tools/MinecraftStrongholdFinder'));
const MinecraftPixelArtConverter = React.lazy(() => import('../components/tools/MinecraftPixelArtConverter'));
const MinecraftBrewingCalculator = React.lazy(() => import('../components/tools/MinecraftBrewingCalculator'));
const MinecraftRgbGradientTextGenerator = React.lazy(() => import('../components/tools/MinecraftRgbGradientTextGenerator'));
const MinecraftMotdGenerator = React.lazy(() => import('../components/tools/MinecraftMotdGenerator'));
const MinecraftArmorTrimPreviewer = React.lazy(() => import('../components/tools/MinecraftArmorTrimPreviewer'));
const MinecraftShieldDesigner = React.lazy(() => import('../components/tools/MinecraftShieldDesigner'));
const MinecraftPotionDurationConverter = React.lazy(() => import('../components/tools/MinecraftPotionDurationConverter'));
const MinecraftBlockGradientGenerator = React.lazy(() => import('../components/tools/MinecraftBlockGradientGenerator'));
const MinecraftSkinEditor = React.lazy(() => import('../components/tools/MinecraftSkinEditor'));
const MinecraftMapArtPlanner = React.lazy(() => import('../components/tools/MinecraftMapArtPlanner'));
const MinecraftBannerShieldDesigner = React.lazy(() => import('../components/tools/MinecraftBannerShieldDesigner'));
const MinecraftPixelArtPlanner = React.lazy(() => import('../components/tools/MinecraftPixelArtPlanner'));
const MinecraftImageToSkinConverter = React.lazy(() => import('../components/tools/MinecraftImageToSkinConverter'));
const MinecraftCapeElytraDesigner = React.lazy(() => import('../components/tools/MinecraftCapeElytraDesigner'));
const MinecraftTexturePackMaker = React.lazy(() => import('../components/tools/MinecraftTexturePackMaker'));
const MinecraftPaintingCreator = React.lazy(() => import('../components/tools/MinecraftPaintingCreator'));
const MinecraftCropGrowthTimer = React.lazy(() => import('../components/tools/MinecraftCropGrowthTimer'));
const MinecraftBeaconPlanner = React.lazy(() => import('../components/tools/MinecraftBeaconPlanner'));
const MinecraftVillageRaidCalculator = React.lazy(() => import('../components/tools/MinecraftVillageRaidCalculator'));
const MinecraftPortalLinker = React.lazy(() => import('../components/tools/MinecraftPortalLinker'));
const MinecraftFireworkCreator = React.lazy(() => import('../components/tools/MinecraftFireworkCreator'));
// Roblox tools
const RobuxTaxCalculator = React.lazy(() => import('../components/tools/RobuxTaxCalculator'));
const RobloxSoundIdTester = React.lazy(() => import('../components/tools/RobloxSoundIdTester'));
const RobuxCalculator = React.lazy(() => import('../components/tools/RobuxCalculator'));
const RobloxDevExCalculator = React.lazy(() => import('../components/tools/RobloxDevExCalculator'));
const BloxFruitsCalculator = React.lazy(() => import('../components/tools/BloxFruitsCalculator'));
const BloxFruitsXpCalculator = React.lazy(() => import('../components/tools/BloxFruitsXpCalculator'));
const BloxFruitsStatCalculator = React.lazy(() => import('../components/tools/BloxFruitsStatCalculator'));
const BloxFruitsDamageCalculator = React.lazy(() => import('../components/tools/BloxFruitsDamageCalculator'));
const RobloxGamepassRevenueCalculator = React.lazy(() => import('../components/tools/RobloxGamepassRevenueCalculator'));
const RobloxDeveloperEarningsCalculator = React.lazy(() => import('../components/tools/RobloxDeveloperEarningsCalculator'));
const RobloxPremiumPayoutCalculator = React.lazy(() => import('../components/tools/RobloxPremiumPayoutCalculator'));
const BloxFruitsMasteryCalculator = React.lazy(() => import('../components/tools/BloxFruitsMasteryCalculator'));
const BloxFruitsAwakeningCalculator = React.lazy(() => import('../components/tools/BloxFruitsAwakeningCalculator'));
const BloxFruitsRaceV4Calculator = React.lazy(() => import('../components/tools/BloxFruitsRaceV4Calculator'));
const BloxFruitsRaidCalculator = React.lazy(() => import('../components/tools/BloxFruitsRaidCalculator'));
const BloxFruitsFightingStyleCalculator = React.lazy(() => import('../components/tools/BloxFruitsFightingStyleCalculator'));
const BloxFruitsGachaCalculator = React.lazy(() => import('../components/tools/BloxFruitsGachaCalculator'));
const BloxFruitsFruitSpawnTimer = React.lazy(() => import('../components/tools/BloxFruitsFruitSpawnTimer'));
const BloxFruitsTitleTracker = React.lazy(() => import('../components/tools/BloxFruitsTitleTracker'));
const RobloxUsernameGenerator = React.lazy(() => import('../components/tools/RobloxUsernameGenerator'));
const RobloxFontGenerator = React.lazy(() => import('../components/tools/RobloxFontGenerator'));
const RobloxUgcCalculator = React.lazy(() => import('../components/tools/RobloxUgcCalculator'));
const RobloxGameRevenueEstimator = React.lazy(() => import('../components/tools/RobloxGameRevenueEstimator'));
const RobloxShirtTemplateMaker = React.lazy(() => import('../components/tools/RobloxShirtTemplateMaker'));
const RobloxShirtPantsTemplateMaker = React.lazy(() => import('../components/tools/RobloxShirtPantsTemplateMaker'));
const RobloxClassicTShirtMaker = React.lazy(() => import('../components/tools/RobloxClassicTShirtMaker'));
const RobloxThumbnailResizer = React.lazy(() => import('../components/tools/RobloxThumbnailResizer'));
const RobloxStudsConverter = React.lazy(() => import('../components/tools/RobloxStudsConverter'));
const RobloxBrickColorPicker = React.lazy(() => import('../components/tools/RobloxBrickColorPicker'));
const RobloxLimitedResaleSplitCalculator = React.lazy(() => import('../components/tools/RobloxLimitedResaleSplitCalculator'));
// Fortnite tools
const FortniteXpCalculator = React.lazy(() => import('../components/tools/FortniteXpCalculator'));
const FortniteBattlePassCalculator = React.lazy(() => import('../components/tools/FortniteBattlePassCalculator'));
const FortniteLevelCalculator = React.lazy(() => import('../components/tools/FortniteLevelCalculator'));
const FortniteXpRequiredCalculator = React.lazy(() => import('../components/tools/FortniteXpRequiredCalculator'));
const FortniteSensitivityConverter = React.lazy(() => import('../components/tools/FortniteSensitivityConverter'));
const FortniteEdpiCalculator = React.lazy(() => import('../components/tools/FortniteEdpiCalculator'));
const FortniteDamageCalculator = React.lazy(() => import('../components/tools/FortniteDamageCalculator'));
const FortniteFallDamageCalculator = React.lazy(() => import('../components/tools/FortniteFallDamageCalculator'));
const FortniteDistanceCalculator = React.lazy(() => import('../components/tools/FortniteDistanceCalculator'));
const FortniteSessionTimer = React.lazy(() => import('../components/tools/FortniteSessionTimer'));
const FortniteStormTimer = React.lazy(() => import('../components/tools/FortniteStormTimer'));
const FortniteWeaponDpsCalculator = React.lazy(() => import('../components/tools/FortniteWeaponDpsCalculator'));
const FortniteBuildMaterialsCalculator = React.lazy(() => import('../components/tools/FortniteBuildMaterialsCalculator'));
const FortniteBloomCalculator = React.lazy(() => import('../components/tools/FortniteBloomCalculator'));
// Pokémon GO tools
const PokemonGoCpCalculator = React.lazy(() => import('../components/tools/PokemonGoCpCalculator'));
const PokemonGoIvCalculator = React.lazy(() => import('../components/tools/PokemonGoIvCalculator'));
const PokemonGoEvolutionCpCalculator = React.lazy(() => import('../components/tools/PokemonGoEvolutionCpCalculator'));
const PokemonGoLevelCalculator = React.lazy(() => import('../components/tools/PokemonGoLevelCalculator'));
const PokemonGoStardustCalculator = React.lazy(() => import('../components/tools/PokemonGoStardustCalculator'));
const PokemonGoTradeStardustCalculator = React.lazy(() => import('../components/tools/PokemonGoTradeStardustCalculator'));
const PokemonGoCandyCalculator = React.lazy(() => import('../components/tools/PokemonGoCandyCalculator'));
const PokemonGoPowerUpCostCalculator = React.lazy(() => import('../components/tools/PokemonGoPowerUpCostCalculator'));
const PokemonGoRaidDamageCalculator = React.lazy(() => import('../components/tools/PokemonGoRaidDamageCalculator'));
const PokemonGoPvpCalculator = React.lazy(() => import('../components/tools/PokemonGoPvpCalculator'));
const PokemonGoCatchCpCalculator = React.lazy(() => import('../components/tools/PokemonGoCatchCpCalculator'));
const PokemonGoCatchRateCalculator = React.lazy(() => import('../components/tools/PokemonGoCatchRateCalculator'));
const PokemonGoEvolutionXpPlanner = React.lazy(() => import('../components/tools/PokemonGoEvolutionXpPlanner'));
const PokemonGoMegaEnergyCalculator = React.lazy(() => import('../components/tools/PokemonGoMegaEnergyCalculator'));
const PokemonGoBuddyDistanceCalculator = React.lazy(() => import('../components/tools/PokemonGoBuddyDistanceCalculator'));
const PokemonGoMaxCpCalculator = React.lazy(() => import('../components/tools/PokemonGoMaxCpCalculator'));
// Palworld tools
const PalworldBreedingCalculator = React.lazy(() => import('../components/tools/PalworldBreedingCalculator'));
const PalworldReverseBreedingCalculator = React.lazy(() => import('../components/tools/PalworldReverseBreedingCalculator'));
const PalworldBreedingPathFinder = React.lazy(() => import('../components/tools/PalworldBreedingPathFinder'));
const PalworldIvCalculator = React.lazy(() => import('../components/tools/PalworldIvCalculator'));
const PalworldDamageCalculator = React.lazy(() => import('../components/tools/PalworldDamageCalculator'));
const PalworldCaptureCalculator = React.lazy(() => import('../components/tools/PalworldCaptureCalculator'));
const PalworldWorkSpeedCalculator = React.lazy(() => import('../components/tools/PalworldWorkSpeedCalculator'));
const PalworldBaseTeamCalculator = React.lazy(() => import('../components/tools/PalworldBaseTeamCalculator'));
const PalworldCraftingCalculator = React.lazy(() => import('../components/tools/PalworldCraftingCalculator'));
const PalworldMaterialCalculator = React.lazy(() => import('../components/tools/PalworldMaterialCalculator'));
const PalworldCondensationCalculator = React.lazy(() => import('../components/tools/PalworldCondensationCalculator'));
const PalworldTechPointCalculator = React.lazy(() => import('../components/tools/PalworldTechPointCalculator'));
const PalworldPassiveInheritanceCalculator = React.lazy(() => import('../components/tools/PalworldPassiveInheritanceCalculator'));
const PalworldEggIncubationCalculator = React.lazy(() => import('../components/tools/PalworldEggIncubationCalculator'));
const PalworldSanityCalculator = React.lazy(() => import('../components/tools/PalworldSanityCalculator'));
const PalworldRanchCalculator = React.lazy(() => import('../components/tools/PalworldRanchCalculator'));
const PalworldSoulStatueCalculator = React.lazy(() => import('../components/tools/PalworldSoulStatueCalculator'));
const PalworldPassiveStacker = React.lazy(() => import('../components/tools/PalworldPassiveStacker'));
const TeamGenerator = React.lazy(() => import('../components/tools/TeamGenerator'));
const EsportsPrizePoolSplitCalculator = React.lazy(() => import('../components/tools/EsportsPrizePoolSplitCalculator'));
const GamingDecisionWheel = React.lazy(() => import('../components/tools/GamingDecisionWheel'));
const CoinFlipDiceRoller = React.lazy(() => import('../components/tools/CoinFlipDiceRoller'));
const DropSpotRandomizer = React.lazy(() => import('../components/tools/DropSpotRandomizer'));
const TournamentBracketGenerator = React.lazy(() => import('../components/tools/TournamentBracketGenerator'));
const MousePollingRateTest = React.lazy(() => import('../components/tools/MousePollingRateTest'));
const TrueDpiAnalyzer = React.lazy(() => import('../components/tools/TrueDpiAnalyzer'));
const DpiCm360Calculator = React.lazy(() => import('../components/tools/DpiCm360Calculator'));
const TtkCalculator = React.lazy(() => import('../components/tools/TtkCalculator'));
const HeadshotPercentageCalculator = React.lazy(() => import('../components/tools/HeadshotPercentageCalculator'));
const AdsSensitivityCalculator = React.lazy(() => import('../components/tools/AdsSensitivityCalculator'));
const FovAspectRatioCalculator = React.lazy(() => import('../components/tools/FovAspectRatioCalculator'));
const GamerAspectRatioCalculator = React.lazy(() => import('../components/tools/GamerAspectRatioCalculator'));
const PingLatencyEstimator = React.lazy(() => import('../components/tools/PingLatencyEstimator'));
const GenshinDamageCalculator = React.lazy(() => import('../components/tools/GenshinDamageCalculator'));
const GenshinReactionCalculator = React.lazy(() => import('../components/tools/GenshinReactionCalculator'));
const GenshinAscensionCalculator = React.lazy(() => import('../components/tools/GenshinAscensionCalculator'));
const GenshinTalentCalculator = React.lazy(() => import('../components/tools/GenshinTalentCalculator'));
const GenshinEnergyRechargeCalculator = React.lazy(() => import('../components/tools/GenshinEnergyRechargeCalculator'));
const GenshinWeaponEnhancementCalculator = React.lazy(() => import('../components/tools/GenshinWeaponEnhancementCalculator'));
const GenshinPrimogemWishIncomePlanner = React.lazy(() => import('../components/tools/GenshinPrimogemWishIncomePlanner'));
const GenshinWishSimulator = React.lazy(() => import('../components/tools/GenshinWishSimulator'));
const GenshinSereniteaPotCalculator = React.lazy(() => import('../components/tools/GenshinSereniteaPotCalculator'));
const HelldiversBreakpointCalculator = React.lazy(() => import('../components/tools/HelldiversBreakpointCalculator'));
const HelldiversArmorCalculator = React.lazy(() => import('../components/tools/HelldiversArmorCalculator'));
const HelldiversStratagemSyncCalculator = React.lazy(() => import('../components/tools/HelldiversStratagemSyncCalculator'));
const HelldiversXpWarbondCalculator = React.lazy(() => import('../components/tools/HelldiversXpWarbondCalculator'));
const HelldiversDpsRecoilCalculator = React.lazy(() => import('../components/tools/HelldiversDpsRecoilCalculator'));
const HelldiversMajorOrderTracker = React.lazy(() => import('../components/tools/HelldiversMajorOrderTracker'));
const HelldiversSampleCalculator = React.lazy(() => import('../components/tools/HelldiversSampleCalculator'));
const HelldiversShipModuleCalculator = React.lazy(() => import('../components/tools/HelldiversShipModuleCalculator'));
const HelldiversTtkCalculator = React.lazy(() => import('../components/tools/HelldiversTtkCalculator'));
const HelldiversStratagemUnlockCalculator = React.lazy(() => import('../components/tools/HelldiversStratagemUnlockCalculator'));
const HelldiversSuperCreditsCalculator = React.lazy(() => import('../components/tools/HelldiversSuperCreditsCalculator'));
const HelldiversWarbondMedalCalculator = React.lazy(() => import('../components/tools/HelldiversWarbondMedalCalculator'));
const HelldiversEnemyWeaknessCalculator = React.lazy(() => import('../components/tools/HelldiversEnemyWeaknessCalculator'));
const HelldiversArmorTierList = React.lazy(() => import('../components/tools/HelldiversArmorTierList'));
const HelldiversRecoilVisualizer = React.lazy(() => import('../components/tools/HelldiversRecoilVisualizer'));
const HelldiversSampleShipPlanner = React.lazy(() => import('../components/tools/HelldiversSampleShipPlanner'));
const Ps99TradeCalculator = React.lazy(() => import('../components/tools/Ps99TradeCalculator'));
const Ps99ExclusiveDaycareCalculator = React.lazy(() => import('../components/tools/Ps99ExclusiveDaycareCalculator'));
const Ps99EnchantBuilder = React.lazy(() => import('../components/tools/Ps99EnchantBuilder'));
const Ps99EggHatchingCalculator = React.lazy(() => import('../components/tools/Ps99EggHatchingCalculator'));
const Ps99MasteryCalculator = React.lazy(() => import('../components/tools/Ps99MasteryCalculator'));
const Ps99GoldenRainbowCalculator = React.lazy(() => import('../components/tools/Ps99GoldenRainbowCalculator'));
const Ps99RapTracker = React.lazy(() => import('../components/tools/Ps99RapTracker'));
const Ps99ClanBattleCalculator = React.lazy(() => import('../components/tools/Ps99ClanBattleCalculator'));
const Ps99DiamondGrindOptimizer = React.lazy(() => import('../components/tools/Ps99DiamondGrindOptimizer'));
const PetSimFusionCalculator = React.lazy(() => import('../components/tools/PetSimFusionCalculator'));
const FirstDescendantDpsCalculator = React.lazy(() => import('../components/tools/FirstDescendantDpsCalculator'));
const TfdSkillDamageSimulator = React.lazy(() => import('../components/tools/TfdSkillDamageSimulator'));
const TfdReactorChecker = React.lazy(() => import('../components/tools/TfdReactorChecker'));
const TfdAmorphousTracker = React.lazy(() => import('../components/tools/TfdAmorphousTracker'));
const TfdComponentOptimizer = React.lazy(() => import('../components/tools/TfdComponentOptimizer'));
const TfdGoldKuiperCalculator = React.lazy(() => import('../components/tools/TfdGoldKuiperCalculator'));
const TfdInvasionTimer = React.lazy(() => import('../components/tools/TfdInvasionTimer'));
const TfdColossusWeaknessCalculator = React.lazy(() => import('../components/tools/TfdColossusWeaknessCalculator'));
const OnceHumanBlueprintCalculator = React.lazy(() => import('../components/tools/OnceHumanBlueprintCalculator'));
const OnceHumanMysticalCrateMap = React.lazy(() => import('../components/tools/OnceHumanMysticalCrateMap'));
const OnceHumanAcidFarmCalculator = React.lazy(() => import('../components/tools/OnceHumanAcidFarmCalculator'));
const OnceHumanWeaponCalibrationTool = React.lazy(() => import('../components/tools/OnceHumanWeaponCalibrationTool'));
const OnceHumanCradleOverridePlanner = React.lazy(() => import('../components/tools/OnceHumanCradleOverridePlanner'));
const OnceHumanDevianceOptimizer = React.lazy(() => import('../components/tools/OnceHumanDevianceOptimizer'));
const OnceHumanMemeticPlanner = React.lazy(() => import('../components/tools/OnceHumanMemeticPlanner'));
const OnceHumanBossLootCalculator = React.lazy(() => import('../components/tools/OnceHumanBossLootCalculator'));
const WuwaEchoTuningEvaluator = React.lazy(() => import('../components/tools/WuwaEchoTuningEvaluator'));
const WuwaPityPullPlanner = React.lazy(() => import('../components/tools/WuwaPityPullPlanner'));
const WuwaResonanceChainCalculator = React.lazy(() => import('../components/tools/WuwaResonanceChainCalculator'));
const WuwaAscensionMaterialCalculator = React.lazy(() => import('../components/tools/WuwaAscensionMaterialCalculator'));
const WuwaShellCreditOptimizer = React.lazy(() => import('../components/tools/WuwaShellCreditOptimizer'));
const WuwaSonataSynergyBuilder = React.lazy(() => import('../components/tools/WuwaSonataSynergyBuilder'));
const WuwaDamageCalculator = React.lazy(() => import('../components/tools/WuwaDamageCalculator'));
const WuwaConveneSimulator = React.lazy(() => import('../components/tools/WuwaConveneSimulator'));
const ZzzDriveDiscOptimizer = React.lazy(() => import('../components/tools/ZzzDriveDiscOptimizer'));
const ZzzPolychromePityCalculator = React.lazy(() => import('../components/tools/ZzzPolychromePityCalculator'));
const ZzzDazeStunCalculator = React.lazy(() => import('../components/tools/ZzzDazeStunCalculator'));
const ZzzBangbooSynergySelector = React.lazy(() => import('../components/tools/ZzzBangbooSynergySelector'));
const ZzzInterKnotBatteryPlanner = React.lazy(() => import('../components/tools/ZzzInterKnotBatteryPlanner'));
const ZzzWEngineComparisonTool = React.lazy(() => import('../components/tools/ZzzWEngineComparisonTool'));
const ZzzAgentDamageCalculator = React.lazy(() => import('../components/tools/ZzzAgentDamageCalculator'));
const ZzzSignalSearchSimulator = React.lazy(() => import('../components/tools/ZzzSignalSearchSimulator'));
const HsrWarpSimulator = React.lazy(() => import('../components/tools/HsrWarpSimulator'));
const HsrPityCalculator = React.lazy(() => import('../components/tools/HsrPityCalculator'));
const HsrStellarJadePlanner = React.lazy(() => import('../components/tools/HsrStellarJadePlanner'));
const HsrSpeedCalculator = React.lazy(() => import('../components/tools/HsrSpeedCalculator'));
const HsrDamageCalculator = React.lazy(() => import('../components/tools/HsrDamageCalculator'));
const HsrRelicScorer = React.lazy(() => import('../components/tools/HsrRelicScorer'));
const GachaGearSubstatOptimizer = React.lazy(() => import('../components/tools/GachaGearSubstatOptimizer'));
const TypeSoulStatPlanner = React.lazy(() => import('../components/tools/TypeSoulStatPlanner').then(m => ({ default: m.TypeSoulStatPlanner })));
const TypeSoulStatTreeAllocator = React.lazy(() => import('../components/tools/TypeSoulStatTreeAllocator'));
const TypeSoulGradeCalculator = React.lazy(() => import('../components/tools/TypeSoulGradeCalculator'));
const TypeSoulEvolutionTracker = React.lazy(() => import('../components/tools/TypeSoulEvolutionTracker'));
const TypeSoulRaidDropChecker = React.lazy(() => import('../components/tools/TypeSoulRaidDropChecker'));
const TypeSoulClanBuffSimulator = React.lazy(() => import('../components/tools/TypeSoulClanBuffSimulator'));
const TypeSoulComboGauge = React.lazy(() => import('../components/tools/TypeSoulComboGauge'));
const Bg3DiceCalculator = React.lazy(() => import('../components/tools/Bg3DiceCalculator').then(m => ({ default: m.Bg3DiceCalculator })));
const Bg3MulticlassSpellBuilder = React.lazy(() => import('../components/tools/Bg3MulticlassSpellBuilder'));
const Bg3AlchemyRecipeFinder = React.lazy(() => import('../components/tools/Bg3AlchemyRecipeFinder'));
const Bg3CompanionApprovalTracker = React.lazy(() => import('../components/tools/Bg3CompanionApprovalTracker'));
const Bg3ArmorClassOptimizer = React.lazy(() => import('../components/tools/Bg3ArmorClassOptimizer'));
const Bg3WeaponActionDamageCounter = React.lazy(() => import('../components/tools/Bg3WeaponActionDamageCounter'));
const Bg3OriginPassiveGuide = React.lazy(() => import('../components/tools/Bg3OriginPassiveGuide'));
const Bg3CharacterBuildPlanner = React.lazy(() => import('../components/tools/Bg3CharacterBuildPlanner'));
const LethalCompanyQuotaCalculator = React.lazy(() => import('../components/tools/LethalCompanyQuotaCalculator').then(m => ({ default: m.LethalCompanyQuotaCalculator })));
const LethalCompanyQuotaMarginMatrix = React.lazy(() => import('../components/tools/LethalCompanyQuotaMarginMatrix'));
const LethalCompanyMonsterDangerRating = React.lazy(() => import('../components/tools/LethalCompanyMonsterDangerRating'));
const LethalCompanyStoreBudgetPlanner = React.lazy(() => import('../components/tools/LethalCompanyStoreBudgetPlanner'));
const LethalCompanyShipUpgradeRoi = React.lazy(() => import('../components/tools/LethalCompanyShipUpgradeRoi'));
const LethalCompanySpookTubeRevenueCalculator = React.lazy(() => import('../components/tools/LethalCompanySpookTubeRevenueCalculator'));
const LethalCompanyNextQuotaPredictor = React.lazy(() => import('../components/tools/LethalCompanyNextQuotaPredictor'));
const StarfieldOutpostCalculator = React.lazy(() => import('../components/tools/StarfieldOutpostCalculator').then(m => ({ default: m.StarfieldOutpostCalculator })));
const StarfieldShipBuilderCalculator = React.lazy(() => import('../components/tools/StarfieldShipBuilderCalculator'));
const StarfieldOutpostSupplyPlanner = React.lazy(() => import('../components/tools/StarfieldOutpostSupplyPlanner'));
const StarfieldSkillTreeAllocator = React.lazy(() => import('../components/tools/StarfieldSkillTreeAllocator'));
const StarfieldPlanetSurveyChecklist = React.lazy(() => import('../components/tools/StarfieldPlanetSurveyChecklist'));
const StarfieldWeaponModCalculator = React.lazy(() => import('../components/tools/StarfieldWeaponModCalculator'));
const StarfieldCrewBuffCalculator = React.lazy(() => import('../components/tools/StarfieldCrewBuffCalculator'));
const StarfieldOutpostManufacturingCalculator = React.lazy(() => import('../components/tools/StarfieldOutpostManufacturingCalculator'));
const EnshroudedBaseCalculator = React.lazy(() => import('../components/tools/EnshroudedBaseCalculator').then(m => ({ default: m.EnshroudedBaseCalculator })));
const EnshroudedFlameAltarCalculator = React.lazy(() => import('../components/tools/EnshroudedFlameAltarCalculator'));
const EnshroudedBuildingBlockCalculator = React.lazy(() => import('../components/tools/EnshroudedBuildingBlockCalculator'));
const EnshroudedSurvivorRecipeFinder = React.lazy(() => import('../components/tools/EnshroudedSurvivorRecipeFinder'));
const EnshroudedComfortBuffTimer = React.lazy(() => import('../components/tools/EnshroudedComfortBuffTimer'));
const EnshroudedSkillTreePlanner = React.lazy(() => import('../components/tools/EnshroudedSkillTreePlanner'));
const EnshroudedGliderGrappleUpgrader = React.lazy(() => import('../components/tools/EnshroudedGliderGrappleUpgrader'));
const EnshroudedSkillPointBudgetCalculator = React.lazy(() => import('../components/tools/EnshroudedSkillPointBudgetCalculator'));
const NightingaleRealmCardMatrix = React.lazy(() => import('../components/tools/NightingaleRealmCardMatrix'));
const NightingaleMinorCardSimulator = React.lazy(() => import('../components/tools/NightingaleMinorCardSimulator'));
const NightingaleGearScoreCalculator = React.lazy(() => import('../components/tools/NightingaleGearScoreCalculator'));
const NightingaleResourceStatsOptimizer = React.lazy(() => import('../components/tools/NightingaleResourceStatsOptimizer'));
const NightingaleEssenceTraderPlanner = React.lazy(() => import('../components/tools/NightingaleEssenceTraderPlanner'));
const CrkTeamBuilderTool = React.lazy(() => import('../components/tools/CrkTeamBuilderTool'));
const CrkToppingOptimizerTool = React.lazy(() => import('../components/tools/CrkToppingOptimizerTool'));
const CrkProductionChainPlannerTool = React.lazy(() => import('../components/tools/CrkProductionChainPlannerTool'));
const CrkUpgradePlannerTool = React.lazy(() => import('../components/tools/CrkUpgradePlannerTool'));
const CrkPityPlannerTool = React.lazy(() => import('../components/tools/CrkPityPlannerTool'));
const CrkEventTimersTool = React.lazy(() => import('../components/tools/CrkEventTimersTool'));
const AfkjBossTeamPlannerTool = React.lazy(() => import('../components/tools/AfkjBossTeamPlannerTool'));
const AfkjAscensionPlannerTool = React.lazy(() => import('../components/tools/AfkjAscensionPlannerTool'));
const AfkjResourcePlannerTool = React.lazy(() => import('../components/tools/AfkjResourcePlannerTool'));
const AfkjSummonPlannerTool = React.lazy(() => import('../components/tools/AfkjSummonPlannerTool'));
const AfkjTeamBuilderTool = React.lazy(() => import('../components/tools/AfkjTeamBuilderTool'));
const AfkjSeasonTrackerTool = React.lazy(() => import('../components/tools/AfkjSeasonTrackerTool'));
const MogoStickerTrackerTool = React.lazy(() => import('../components/tools/MogoStickerTrackerTool'));
const MogoTradeMatchingTool = React.lazy(() => import('../components/tools/MogoTradeMatchingTool'));
const MogoFreeDiceLinksTool = React.lazy(() => import('../components/tools/MogoFreeDiceLinksTool'));
const MogoEventTimersTool = React.lazy(() => import('../components/tools/MogoEventTimersTool'));
const MogoShieldFinderTool = React.lazy(() => import('../components/tools/MogoShieldFinderTool'));
const MogoUpgradeCostPlannerTool = React.lazy(() => import('../components/tools/MogoUpgradeCostPlannerTool'));
const MonopolyGoDiceGoalCalculator = React.lazy(() => import('../components/tools/MonopolyGoDiceGoalCalculator'));
const SkDamageCalculator = React.lazy(() => import('../components/tools/SkDamageCalculator'));
const SkGearManager = React.lazy(() => import('../components/tools/SkGearManager'));
const SkTeamBuilder = React.lazy(() => import('../components/tools/SkTeamBuilder'));
const SkRubyCalculator = React.lazy(() => import('../components/tools/SkRubyCalculator'));
const SkShopOptimizer = React.lazy(() => import('../components/tools/SkShopOptimizer'));
const SkGachaPlanner = React.lazy(() => import('../components/tools/SkGachaPlanner'));
const CmVillageCalculator = React.lazy(() => import('../components/tools/CmVillageCalculator'));
const CmFreeSpinLinks = React.lazy(() => import('../components/tools/CmFreeSpinLinks'));
const CmCardTracker = React.lazy(() => import('../components/tools/CmCardTracker'));
const CmEventPlanner = React.lazy(() => import('../components/tools/CmEventPlanner'));
const CmPetTimer = React.lazy(() => import('../components/tools/CmPetTimer'));
const GrowAGardenCropValueCalculator = React.lazy(() => import('../components/tools/GrowAGardenCropValueCalculator'));
const GrowAGardenMutationCalculator = React.lazy(() => import('../components/tools/GrowAGardenMutationCalculator'));
const GrowAGardenEggHatchingCalculator = React.lazy(() => import('../components/tools/GrowAGardenEggHatchingCalculator'));
const GrowAGardenTradeCalculator = React.lazy(() => import('../components/tools/GrowAGardenTradeCalculator'));
const GrowAGardenStockTimer = React.lazy(() => import('../components/tools/GrowAGardenStockTimer'));
const GrowAGardenPetAgeWeightCalculator = React.lazy(() => import('../components/tools/GrowAGardenPetAgeWeightCalculator'));
const GtaOnlineNightclubProfitCalculator = React.lazy(() => import('../components/tools/GtaOnlineNightclubProfitCalculator'));
const GtaOnlineAcidLabProfitCalculator = React.lazy(() => import('../components/tools/GtaOnlineAcidLabProfitCalculator'));
const GtaOnlineCayoPericoPayoutCalculator = React.lazy(() => import('../components/tools/GtaOnlineCayoPericoPayoutCalculator'));
const GtaOnlineHeistSplitCalculator = React.lazy(() => import('../components/tools/GtaOnlineHeistSplitCalculator'));
const GtaOnlineBusinessRoiCalculator = React.lazy(() => import('../components/tools/GtaOnlineBusinessRoiCalculator'));
const GtaOnlineCooldownPlanner = React.lazy(() => import('../components/tools/GtaOnlineCooldownPlanner'));
const GtaOnlineBunkerProfitCalculator = React.lazy(() => import('../components/tools/GtaOnlineBunkerProfitCalculator'));
const GtaOnlineVehicleCargoCalculator = React.lazy(() => import('../components/tools/GtaOnlineVehicleCargoCalculator'));
const GtaOnlineMcBusinessProfitCalculator = React.lazy(() => import('../components/tools/GtaOnlineMcBusinessProfitCalculator'));
const GtaOnlineSpecialCargoCrateValueCalculator = React.lazy(() => import('../components/tools/GtaOnlineSpecialCargoCrateValueCalculator'));
const GtaOnlineHangarCargoCalculator = React.lazy(() => import('../components/tools/GtaOnlineHangarCargoCalculator'));
const Gta6CheatCodeFinder = React.lazy(() => import('../components/tools/Gta6CheatCodeFinder'));
const PokemonCatchRateCalculator = React.lazy(() => import('../components/tools/PokemonCatchRateCalculator'));
const PokemonDamageCalculator = React.lazy(() => import('../components/tools/PokemonDamageCalculator'));
const PokemonStatCalculator = React.lazy(() => import('../components/tools/PokemonStatCalculator'));
const PokemonTypeEffectivenessCalculator = React.lazy(() => import('../components/tools/PokemonTypeEffectivenessCalculator'));
const PokemonTeamTypeCoverageChecker = React.lazy(() => import('../components/tools/PokemonTeamTypeCoverageChecker'));
const PokemonShinyOddsCalculator = React.lazy(() => import('../components/tools/PokemonShinyOddsCalculator'));
const PokemonEvCalculator = React.lazy(() => import('../components/tools/PokemonEvCalculator'));
const PokemonExperienceCalculator = React.lazy(() => import('../components/tools/PokemonExperienceCalculator'));
const OsrsSkillXpCalculator = React.lazy(() => import('../components/tools/OsrsSkillXpCalculator'));
const OsrsCombatLevelCalculator = React.lazy(() => import('../components/tools/OsrsCombatLevelCalculator'));
const OsrsMaxHitCalculator = React.lazy(() => import('../components/tools/OsrsMaxHitCalculator'));
const OsrsDpsCalculator = React.lazy(() => import('../components/tools/OsrsDpsCalculator'));
const OsrsPrayerCalculator = React.lazy(() => import('../components/tools/OsrsPrayerCalculator'));
const OsrsSlayerPointsCalculator = React.lazy(() => import('../components/tools/OsrsSlayerPointsCalculator'));
const OsrsDropRateCalculator = React.lazy(() => import('../components/tools/OsrsDropRateCalculator'));
const OsrsPetChanceCalculator = React.lazy(() => import('../components/tools/OsrsPetChanceCalculator'));
const OsrsHerbloreCalculator = React.lazy(() => import('../components/tools/OsrsHerbloreCalculator'));
const OsrsConstructionCalculator = React.lazy(() => import('../components/tools/OsrsConstructionCalculator'));
const OsrsRunecraftingCalculator = React.lazy(() => import('../components/tools/OsrsRunecraftingCalculator'));
const OsrsWintertodtCalculator = React.lazy(() => import('../components/tools/OsrsWintertodtCalculator'));
const OsrsRaidPurpleChanceCalculator = React.lazy(() => import('../components/tools/OsrsRaidPurpleChanceCalculator'));
const OsrsRangedMaxHitCalculator = React.lazy(() => import('../components/tools/OsrsRangedMaxHitCalculator'));
const OsrsMagicMaxHitCalculator = React.lazy(() => import('../components/tools/OsrsMagicMaxHitCalculator'));
const OsrsDpsComparison = React.lazy(() => import('../components/tools/OsrsDpsComparison'));
const OsrsGeTaxCalculator = React.lazy(() => import('../components/tools/OsrsGeTaxCalculator'));
const OsrsDropSimulator = React.lazy(() => import('../components/tools/OsrsDropSimulator'));
const OsrsFarmingPlanner = React.lazy(() => import('../components/tools/OsrsFarmingPlanner'));
const OsrsFarmingTickTimer = React.lazy(() => import('../components/tools/OsrsFarmingTickTimer'));
const OsrsBirdhouseCalculator = React.lazy(() => import('../components/tools/OsrsBirdhouseCalculator'));
const OsrsQuestRequirementsChecker = React.lazy(() => import('../components/tools/OsrsQuestRequirementsChecker'));
const PubgMobileSensitivityGenerator = React.lazy(() => import('../components/tools/PubgMobileSensitivityGenerator'));
const PubgMobileSensitivityConverter = React.lazy(() => import('../components/tools/PubgMobileSensitivityConverter'));
const PubgMobileEmulatorSensitivityConverter = React.lazy(() => import('../components/tools/PubgMobileEmulatorSensitivityConverter'));
const PubgMobileNicknameGenerator = React.lazy(() => import('../components/tools/PubgMobileNicknameGenerator'));
const PubgMobileClanNameGenerator = React.lazy(() => import('../components/tools/PubgMobileClanNameGenerator'));
const PubgMobileUcConverter = React.lazy(() => import('../components/tools/PubgMobileUcConverter'));
const PubgMobileUcPackOptimizer = React.lazy(() => import('../components/tools/PubgMobileUcPackOptimizer'));
const PubgMobileGunLabCalculator = React.lazy(() => import('../components/tools/PubgMobileGunLabCalculator'));
const PubgMobileDamageCalculator = React.lazy(() => import('../components/tools/PubgMobileDamageCalculator'));
const PubgMobileWeaponDuel = React.lazy(() => import('../components/tools/PubgMobileWeaponDuel'));
const PubgMobileKdCalculator = React.lazy(() => import('../components/tools/PubgMobileKdCalculator'));
const PubgMobileRankPointsPlanner = React.lazy(() => import('../components/tools/PubgMobileRankPointsPlanner'));
const PubgMobileLuckySpinSimulator = React.lazy(() => import('../components/tools/PubgMobileLuckySpinSimulator'));
const FreeFireSensitivityGenerator = React.lazy(() => import('../components/tools/FreeFireSensitivityGenerator'));
const FreeFireSensitivityScaleConverter = React.lazy(() => import('../components/tools/FreeFireSensitivityScaleConverter'));
const FreeFireDeviceSensitivityConverter = React.lazy(() => import('../components/tools/FreeFireDeviceSensitivityConverter'));
const FreeFireEvoGunTokenCalculator = React.lazy(() => import('../components/tools/FreeFireEvoGunTokenCalculator'));
const FreeFireDiamondsMoneyConverter = React.lazy(() => import('../components/tools/FreeFireDiamondsMoneyConverter'));
const FreeFireDiamondCostCalculator = React.lazy(() => import('../components/tools/FreeFireDiamondCostCalculator'));
const FreeFireDiamondPackOptimizer = React.lazy(() => import('../components/tools/FreeFireDiamondPackOptimizer'));
const FreeFireNicknameGenerator = React.lazy(() => import('../components/tools/FreeFireNicknameGenerator'));
const FreeFireGuildNameGenerator = React.lazy(() => import('../components/tools/FreeFireGuildNameGenerator'));
const FreeFireDamageTtkCalculator = React.lazy(() => import('../components/tools/FreeFireDamageTtkCalculator'));
const FreeFireWeaponComparison = React.lazy(() => import('../components/tools/FreeFireWeaponComparison'));
const FreeFireKdStatsCalculator = React.lazy(() => import('../components/tools/FreeFireKdStatsCalculator'));
const FreeFireEvoVaultSpinSimulator = React.lazy(() => import('../components/tools/FreeFireEvoVaultSpinSimulator'));
const FreeFireRankPushPlanner = React.lazy(() => import('../components/tools/FreeFireRankPushPlanner'));
const LolRpToUsdConverter = React.lazy(() => import('../components/tools/LolRpToUsdConverter'));
const LolLpCalculator = React.lazy(() => import('../components/tools/LolLpCalculator'));
const LolRankDecayCalculator = React.lazy(() => import('../components/tools/LolRankDecayCalculator'));
const LolChampionMasteryCalculator = React.lazy(() => import('../components/tools/LolChampionMasteryCalculator'));
const LolAccountLevelCalculator = React.lazy(() => import('../components/tools/LolAccountLevelCalculator'));
const LolAbilityHasteCalculator = React.lazy(() => import('../components/tools/LolAbilityHasteCalculator'));
const LolDamageCalculator = React.lazy(() => import('../components/tools/LolDamageCalculator'));
const LolMovementSpeedCalculator = React.lazy(() => import('../components/tools/LolMovementSpeedCalculator'));
const LolObjectiveTimer = React.lazy(() => import('../components/tools/LolObjectiveTimer'));
const LolJungleTimer = React.lazy(() => import('../components/tools/LolJungleTimer'));
const LolSummonerSpellTimer = React.lazy(() => import('../components/tools/LolSummonerSpellTimer'));
const LolBlueEssencePlanner = React.lazy(() => import('../components/tools/LolBlueEssencePlanner'));
const LolBattlePassPlanner = React.lazy(() => import('../components/tools/LolBattlePassPlanner'));
const LolHextechChestSimulator = React.lazy(() => import('../components/tools/LolHextechChestSimulator'));
const LolCsCalculator = React.lazy(() => import('../components/tools/LolCsCalculator'));
const LolWinRateCalculator = React.lazy(() => import('../components/tools/LolWinRateCalculator'));
const LolRoleQuestCalculator = React.lazy(() => import('../components/tools/LolRoleQuestCalculator'));
const LolHonorCalculator = React.lazy(() => import('../components/tools/LolHonorCalculator'));
const LolDodgePenaltyChecker = React.lazy(() => import('../components/tools/LolDodgePenaltyChecker'));
const LolRandomChampionGenerator = React.lazy(() => import('../components/tools/LolRandomChampionGenerator'));
const LolChampionQuiz = React.lazy(() => import('../components/tools/LolChampionQuiz'));
const LolNameGenerator = React.lazy(() => import('../components/tools/LolNameGenerator'));
const ValorantVpConverter = React.lazy(() => import('../components/tools/ValorantVpConverter'));
const ValorantRrCalculator = React.lazy(() => import('../components/tools/ValorantRrCalculator'));
const ValorantAccountLevelCalculator = React.lazy(() => import('../components/tools/ValorantAccountLevelCalculator'));
const ValorantSensitivityConverter = React.lazy(() => import('../components/tools/ValorantSensitivityConverter'));
const ValorantEdpiCalculator = React.lazy(() => import('../components/tools/ValorantEdpiCalculator'));
const ValorantCrosshairBuilder = React.lazy(() => import('../components/tools/ValorantCrosshairBuilder'));
const ValorantEconomyPlanner = React.lazy(() => import('../components/tools/ValorantEconomyPlanner'));
const ValorantEconomyCalculator = React.lazy(() => import('../components/tools/ValorantEconomyCalculator'));
const ValorantSpikeTimer = React.lazy(() => import('../components/tools/ValorantSpikeTimer'));
const ValorantUltimatePointTracker = React.lazy(() => import('../components/tools/ValorantUltimatePointTracker'));
const ValorantBattlePassPlanner = React.lazy(() => import('../components/tools/ValorantBattlePassPlanner'));
const ValorantRadianitePlanner = React.lazy(() => import('../components/tools/ValorantRadianitePlanner'));
const ValorantKingdomCreditsPlanner = React.lazy(() => import('../components/tools/ValorantKingdomCreditsPlanner'));
const ValorantDamageCalculator = React.lazy(() => import('../components/tools/ValorantDamageCalculator'));
const ValorantWinRateCalculator = React.lazy(() => import('../components/tools/ValorantWinRateCalculator'));
const ValorantRandomAgentGenerator = React.lazy(() => import('../components/tools/ValorantRandomAgentGenerator'));
const ValorantAgentQuiz = React.lazy(() => import('../components/tools/ValorantAgentQuiz'));
const ValorantNameGenerator = React.lazy(() => import('../components/tools/ValorantNameGenerator'));
const Cs2CrosshairBuilder = React.lazy(() => import('../components/tools/Cs2CrosshairBuilder'));
const Cs2SensitivityConverter = React.lazy(() => import('../components/tools/Cs2SensitivityConverter'));
const Cs2EdpiCalculator = React.lazy(() => import('../components/tools/Cs2EdpiCalculator'));
const Cs2ViewmodelGenerator = React.lazy(() => import('../components/tools/Cs2ViewmodelGenerator'));
const Cs2FovCalculator = React.lazy(() => import('../components/tools/Cs2FovCalculator'));
const Cs2EconomyPlanner = React.lazy(() => import('../components/tools/Cs2EconomyPlanner'));
const Cs2PremierRatingPlanner = React.lazy(() => import('../components/tools/Cs2PremierRatingPlanner'));
const Cs2LaunchOptionsGenerator = React.lazy(() => import('../components/tools/Cs2LaunchOptionsGenerator'));
const Cs2BindGenerator = React.lazy(() => import('../components/tools/Cs2BindGenerator'));
const Cs2PracticeConfigGenerator = React.lazy(() => import('../components/tools/Cs2PracticeConfigGenerator'));
const Cs2BombTimer = React.lazy(() => import('../components/tools/Cs2BombTimer'));
const Cs2DamageCalculator = React.lazy(() => import('../components/tools/Cs2DamageCalculator'));
const Cs2WinRateCalculator = React.lazy(() => import('../components/tools/Cs2WinRateCalculator'));
const Cs2RandomMapGenerator = React.lazy(() => import('../components/tools/Cs2RandomMapGenerator'));
const Cs2RoleQuiz = React.lazy(() => import('../components/tools/Cs2RoleQuiz'));
const Cs2NameGenerator = React.lazy(() => import('../components/tools/Cs2NameGenerator'));
const Cs2TradeUpCalculator = React.lazy(() => import('../components/tools/Cs2TradeUpCalculator'));
const CodSensitivityConverter = React.lazy(() => import('../components/tools/CodSensitivityConverter'));
const CodEdpiCalculator = React.lazy(() => import('../components/tools/CodEdpiCalculator'));
const CodAdsSensitivityCalculator = React.lazy(() => import('../components/tools/CodAdsSensitivityCalculator'));
const CodSensitivityFinder = React.lazy(() => import('../components/tools/CodSensitivityFinder'));
const CodFovCalculator = React.lazy(() => import('../components/tools/CodFovCalculator'));
const CodTtkCalculator = React.lazy(() => import('../components/tools/CodTtkCalculator'));
const CodXpPrestigePlanner = React.lazy(() => import('../components/tools/CodXpPrestigePlanner'));
const CodBattlePassPlanner = React.lazy(() => import('../components/tools/CodBattlePassPlanner'));
const CodPointsCalculator = React.lazy(() => import('../components/tools/CodPointsCalculator'));
const CodZombiesUpgradePlanner = React.lazy(() => import('../components/tools/CodZombiesUpgradePlanner'));
const CodZombiesEssenceEstimator = React.lazy(() => import('../components/tools/CodZombiesEssenceEstimator'));
const CodRandomLoadoutGenerator = React.lazy(() => import('../components/tools/CodRandomLoadoutGenerator'));
const CodWinRateKdCalculator = React.lazy(() => import('../components/tools/CodWinRateKdCalculator'));
const CodNameGenerator = React.lazy(() => import('../components/tools/CodNameGenerator'));
const CodPlaystyleQuiz = React.lazy(() => import('../components/tools/CodPlaystyleQuiz'));
const EafcChemistryCalculator = React.lazy(() => import('../components/tools/EafcChemistryCalculator'));
const EafcChemistryStylePicker = React.lazy(() => import('../components/tools/EafcChemistryStylePicker'));
const EafcSbcSquadRatingCalculator = React.lazy(() => import('../components/tools/EafcSbcSquadRatingCalculator'));
const EafcFcPointsCalculator = React.lazy(() => import('../components/tools/EafcFcPointsCalculator'));
const EafcSeasonPassPlanner = React.lazy(() => import('../components/tools/EafcSeasonPassPlanner'));
const EafcChampionsPlanner = React.lazy(() => import('../components/tools/EafcChampionsPlanner'));
const EafcSkillMovesFinder = React.lazy(() => import('../components/tools/EafcSkillMovesFinder'));
const EafcPlayerComparison = React.lazy(() => import('../components/tools/EafcPlayerComparison'));
const EafcWinRateCalculator = React.lazy(() => import('../components/tools/EafcWinRateCalculator'));
const EafcRandomSquadBuilder = React.lazy(() => import('../components/tools/EafcRandomSquadBuilder'));
const EafcEvolutionTracker = React.lazy(() => import('../components/tools/EafcEvolutionTracker'));
const EafcNameGenerator = React.lazy(() => import('../components/tools/EafcNameGenerator'));
const EafcPlaystyleQuiz = React.lazy(() => import('../components/tools/EafcPlaystyleQuiz'));
const MouseDpiAnalyzer = React.lazy(() => import('../components/tools/MouseDpiAnalyzer'));
const CpsTest = React.lazy(() => import('../components/tools/CpsTest'));
const CpsClickSpeedTest = React.lazy(() => import('../components/tools/CpsClickSpeedTest'));
const DoubleClickTest = React.lazy(() => import('../components/tools/DoubleClickTest'));
const PollingRateTest = React.lazy(() => import('../components/tools/PollingRateTest'));
const ReactionTimeTest = React.lazy(() => import('../components/tools/ReactionTimeTest'));
const ReactionTimeBenchmark = React.lazy(() => import('../components/tools/ReactionTimeBenchmark'));
const KeyboardGhostingTest = React.lazy(() => import('../components/tools/KeyboardGhostingTest'));
const KeyboardTester = React.lazy(() => import('../components/tools/KeyboardTester'));
const MonitorHzTest = React.lazy(() => import('../components/tools/MonitorHzTest'));
const FrameSkippingTest = React.lazy(() => import('../components/tools/FrameSkippingTest'));
const DeadPixelTest = React.lazy(() => import('../components/tools/DeadPixelTest'));
const MicTest = React.lazy(() => import('../components/tools/MicTest'));
const CameraTest = React.lazy(() => import('../components/tools/CameraTest'));
const SpeakerTest = React.lazy(() => import('../components/tools/SpeakerTest'));
const GameCompatibilityChecker = React.lazy(() => import('../components/tools/GameCompatibilityChecker'));
const GameStoragePlanner = React.lazy(() => import('../components/tools/GameStoragePlanner'));
const DownloadTimeCalculator = React.lazy(() => import('../components/tools/DownloadTimeCalculator'));
const FovConverter = React.lazy(() => import('../components/tools/FovConverter'));
const GamepadTester = React.lazy(() => import('../components/tools/GamepadTester'));
const StickDriftTest = React.lazy(() => import('../components/tools/StickDriftTest'));
const ControllerVibrationTest = React.lazy(() => import('../components/tools/ControllerVibrationTest'));
const AimTrainer = React.lazy(() => import('../components/tools/AimTrainer'));
const CrosshairGenerator = React.lazy(() => import('../components/tools/CrosshairGenerator'));
const PerlerBeadPatternMaker = React.lazy(() => import('../components/tools/PerlerBeadPatternMaker'));
const CrossStitchPatternMaker = React.lazy(() => import('../components/tools/CrossStitchPatternMaker'));
const GamingClanLogoMaker = React.lazy(() => import('../components/tools/GamingClanLogoMaker'));
const Dota2MmrRankCalculator = React.lazy(() => import('../components/tools/Dota2MmrRankCalculator'));
const Dota2HeroCounterPicker = React.lazy(() => import('../components/tools/Dota2HeroCounterPicker'));
const Dota2DraftSimulator = React.lazy(() => import('../components/tools/Dota2DraftSimulator'));
const Dota2ItemBuildPlanner = React.lazy(() => import('../components/tools/Dota2ItemBuildPlanner'));
const Dota2DamageCalculator = React.lazy(() => import('../components/tools/Dota2DamageCalculator'));
const Dota2AttributeStatsCalculator = React.lazy(() => import('../components/tools/Dota2AttributeStatsCalculator'));
const Dota2RoshanTimer = React.lazy(() => import('../components/tools/Dota2RoshanTimer'));
const Dota2BuybackCalculator = React.lazy(() => import('../components/tools/Dota2BuybackCalculator'));
const Dota2XpLevelCalculator = React.lazy(() => import('../components/tools/Dota2XpLevelCalculator'));
const Dota2LastHitTrainer = React.lazy(() => import('../components/tools/Dota2LastHitTrainer'));
const Dota2WardTimer = React.lazy(() => import('../components/tools/Dota2WardTimer'));
const Dota2CreepStackTimer = React.lazy(() => import('../components/tools/Dota2CreepStackTimer'));
const Dota2ComebackGoldCalculator = React.lazy(() => import('../components/tools/Dota2ComebackGoldCalculator'));
const Dota2RandomHeroGenerator = React.lazy(() => import('../components/tools/Dota2RandomHeroGenerator'));
const Dota2HeroComparison = React.lazy(() => import('../components/tools/Dota2HeroComparison'));
const ApexRankedPointsCalculator = React.lazy(() => import('../components/tools/ApexRankedPointsCalculator'));
const ApexWeaponTtkCalculator = React.lazy(() => import('../components/tools/ApexWeaponTtkCalculator'));
const ApexSensitivityConverter = React.lazy(() => import('../components/tools/ApexSensitivityConverter'));
const ApexPackHeirloomCalculator = React.lazy(() => import('../components/tools/ApexPackHeirloomCalculator'));
const ApexWeaponComparison = React.lazy(() => import('../components/tools/ApexWeaponComparison'));
const ApexLegendTeamBuilder = React.lazy(() => import('../components/tools/ApexLegendTeamBuilder'));
const ApexRingTimer = React.lazy(() => import('../components/tools/ApexRingTimer'));
const ApexEvoShieldCalculator = React.lazy(() => import('../components/tools/ApexEvoShieldCalculator'));
const ApexSuperglideTrainer = React.lazy(() => import('../components/tools/ApexSuperglideTrainer'));
const ApexRandomLegendGenerator = React.lazy(() => import('../components/tools/ApexRandomLegendGenerator'));
const ApexCraftingPlanner = React.lazy(() => import('../components/tools/ApexCraftingPlanner'));
const ApexRankDistribution = React.lazy(() => import('../components/tools/ApexRankDistribution'));
const RocketLeagueRankCalculator = React.lazy(() => import('../components/tools/RocketLeagueRankCalculator'));
const RocketLeagueCameraSettings = React.lazy(() => import('../components/tools/RocketLeagueCameraSettings'));
const RocketLeagueSensitivityConverter = React.lazy(() => import('../components/tools/RocketLeagueSensitivityConverter'));
const RocketLeagueHitboxComparison = React.lazy(() => import('../components/tools/RocketLeagueHitboxComparison'));
const RocketLeagueCarComparison = React.lazy(() => import('../components/tools/RocketLeagueCarComparison'));
const RocketLeagueBoostPadTimer = React.lazy(() => import('../components/tools/RocketLeagueBoostPadTimer'));
const RocketLeagueXpLevelCalculator = React.lazy(() => import('../components/tools/RocketLeagueXpLevelCalculator'));
const RocketLeagueRandomCarGenerator = React.lazy(() => import('../components/tools/RocketLeagueRandomCarGenerator'));
const RocketLeagueRankDistribution = React.lazy(() => import('../components/tools/RocketLeagueRankDistribution'));
const RocketLeagueShotPlacementTrainer = React.lazy(() => import('../components/tools/RocketLeagueShotPlacementTrainer'));
const BrawlStarsTrophyPlanner = React.lazy(() => import('../components/tools/BrawlStarsTrophyPlanner'));
const BrawlStarsBrawlerCounterPicker = React.lazy(() => import('../components/tools/BrawlStarsBrawlerCounterPicker'));
const BrawlStarsTeamBuilder = React.lazy(() => import('../components/tools/BrawlStarsTeamBuilder'));
const BrawlStarsUpgradeCalculator = React.lazy(() => import('../components/tools/BrawlStarsUpgradeCalculator'));
const BrawlStarsMasteryCalculator = React.lazy(() => import('../components/tools/BrawlStarsMasteryCalculator'));
const BrawlStarsRandomBrawlerGenerator = React.lazy(() => import('../components/tools/BrawlStarsRandomBrawlerGenerator'));
const BrawlStarsBrawlerComparison = React.lazy(() => import('../components/tools/BrawlStarsBrawlerComparison'));
const BrawlStarsGemCalculator = React.lazy(() => import('../components/tools/BrawlStarsGemCalculator'));
const BrawlStarsHyperchargePlanner = React.lazy(() => import('../components/tools/BrawlStarsHyperchargePlanner'));
const BrawlStarsWinStreakCalculator = React.lazy(() => import('../components/tools/BrawlStarsWinStreakCalculator'));
const ModularGamingTool = React.lazy(() => import('../components/tools/ModularGamingTool'));

interface ToolDetailPageProps {
  tool: ToolItem;
  onNavigate: (path: string) => void;
}

export default function ToolDetailPage({ tool, onNavigate }: ToolDetailPageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const game = getGameById(tool.gameId);
  const category = getCategoryById(tool.categoryId);

  // Dynamic component map
  const renderToolComponent = () => {
    switch (tool.id) {
      case 'minecraft-circle-generator':
        return <MinecraftCircleGenerator />;
      case 'minecraft-sphere-generator':
        return <MinecraftSphereGenerator />;
      case 'minecraft-dome-generator':
        return <MinecraftDomeGenerator />;
      case 'minecraft-nether-portal-calculator':
        return <MinecraftNetherPortalCalculator />;
      case 'minecraft-coordinate-converter':
        return <MinecraftCoordinateConverter />;
      case 'minecraft-distance-calculator':
        return <MinecraftDistanceCalculator />;
      case 'minecraft-xp-calculator':
        return <MinecraftXpCalculator />;
      case 'minecraft-enchantment-calculator':
        return <MinecraftEnchantmentCalculator />;
      case 'minecraft-anvil-cost-calculator':
        return <MinecraftAnvilCostCalculator />;
      case 'minecraft-stack-calculator':
        return <MinecraftStackCalculator />;
      case 'minecraft-beacon-calculator':
        return <MinecraftBeaconCalculator />;
      case 'minecraft-damage-calculator':
        return <MinecraftDamageCalculator />;
      case 'minecraft-armor-damage-reduction-calculator':
        return <MinecraftArmorCalculator />;
      case 'minecraft-redstone-tick-calculator':
        return <MinecraftRedstoneTickCalculator />;
      case 'minecraft-furnace-fuel-calculator':
        return <MinecraftFurnaceFuelCalculator />;
      case 'minecraft-oval-generator':
        return <MinecraftOvalGenerator />;
      case 'minecraft-slime-chunk-finder':
        return <MinecraftSlimeChunkFinder />;
      case 'minecraft-banner-designer':
        return <MinecraftBannerDesigner />;
      case 'minecraft-stronghold-finder':
        return <MinecraftStrongholdFinder />;
      case 'minecraft-pixel-art-converter':
        return <MinecraftPixelArtConverter />;
      case 'minecraft-brewing-calculator':
        return <MinecraftBrewingCalculator />;
      case 'minecraft-rgb-gradient-text-generator':
        return <MinecraftRgbGradientTextGenerator />;
      case 'minecraft-motd-generator':
        return <MinecraftMotdGenerator />;
      case 'minecraft-armor-trim-previewer':
        return <MinecraftArmorTrimPreviewer />;
      case 'minecraft-shield-designer':
        return <MinecraftShieldDesigner />;
      case 'minecraft-potion-duration-converter':
        return <MinecraftPotionDurationConverter />;
      case 'minecraft-block-gradient-generator':
        return <MinecraftBlockGradientGenerator />;
      case 'minecraft-skin-editor':
        return <MinecraftSkinEditor />;
      case 'minecraft-map-art-planner':
        return <MinecraftMapArtPlanner />;
      case 'minecraft-banner-shield-designer':
        return <MinecraftBannerShieldDesigner />;
      case 'minecraft-pixel-art-planner':
        return <MinecraftPixelArtPlanner />;
      case 'minecraft-image-to-skin-converter':
        return <MinecraftImageToSkinConverter onNavigate={onNavigate} />;
      case 'minecraft-cape-elytra-designer':
        return <MinecraftCapeElytraDesigner onNavigate={onNavigate} />;
      case 'minecraft-texture-pack-maker':
        return <MinecraftTexturePackMaker onNavigate={onNavigate} />;
      case 'minecraft-painting-creator':
        return <MinecraftPaintingCreator onNavigate={onNavigate} />;
      case 'minecraft-crop-growth-timer':
        return <MinecraftCropGrowthTimer />;
      case 'minecraft-pyramid-beacon-planner':
        return <MinecraftBeaconPlanner />;
      case 'minecraft-village-raid-calculator':
        return <MinecraftVillageRaidCalculator />;
      case 'minecraft-3d-portal-linker':
        return <MinecraftPortalLinker />;
      case 'minecraft-firework-star-creator':
        return <MinecraftFireworkCreator />;
      case 'robux-tax-calculator':
        return <RobuxTaxCalculator />;
      case 'roblox-sound-id-tester':
        return <RobloxSoundIdTester />;
      case 'roblox-limited-resale-split-calculator':
        return <RobloxLimitedResaleSplitCalculator />;
      case 'robux-to-usd-calculator':
        return <RobuxCalculator />;
      case 'roblox-devex-calculator':
        return <RobloxDevExCalculator />;
      case 'blox-fruits-trading-calculator':
        return <BloxFruitsCalculator />;
      case 'blox-fruits-xp-calculator':
        return <BloxFruitsXpCalculator />;
      case 'blox-fruits-stat-calculator':
        return <BloxFruitsStatCalculator />;
      case 'blox-fruits-damage-calculator':
        return <BloxFruitsDamageCalculator />;
      case 'roblox-gamepass-revenue-calculator':
        return <RobloxGamepassRevenueCalculator />;
      case 'roblox-group-payout-calculator':
        return <RobloxDeveloperEarningsCalculator />;
      case 'roblox-premium-payout-calculator':
        return <RobloxPremiumPayoutCalculator />;
      case 'blox-fruits-mastery-calculator':
        return <BloxFruitsMasteryCalculator />;
      case 'blox-fruits-awakening-calculator':
        return <BloxFruitsAwakeningCalculator />;
      case 'blox-fruits-race-v4-calculator':
        return <BloxFruitsRaceV4Calculator />;
      case 'blox-fruits-raid-calculator':
        return <BloxFruitsRaidCalculator />;
      case 'blox-fruits-fighting-style-calculator':
        return <BloxFruitsFightingStyleCalculator />;
      case 'blox-fruits-gacha-calculator':
        return <BloxFruitsGachaCalculator />;
      case 'blox-fruits-fruit-spawn-timer':
        return <BloxFruitsFruitSpawnTimer />;
      case 'blox-fruits-title-tracker':
        return <BloxFruitsTitleTracker />;
      case 'roblox-username-generator':
        return <RobloxUsernameGenerator />;
      case 'roblox-font-generator':
        return <RobloxFontGenerator />;
      case 'roblox-ugc-calculator':
        return <RobloxUgcCalculator />;
      case 'roblox-game-revenue-estimator':
        return <RobloxGameRevenueEstimator />;
      case 'roblox-shirt-template-maker':
        return <RobloxShirtTemplateMaker />;
      case 'roblox-shirt-pants-template-maker':
        return <RobloxShirtPantsTemplateMaker />;
      case 'roblox-classic-t-shirt-maker':
        return <RobloxClassicTShirtMaker onNavigate={onNavigate} />;
      case 'roblox-thumbnail-resizer':
        return <RobloxThumbnailResizer />;
      case 'roblox-studs-converter':
        return <RobloxStudsConverter />;
      case 'roblox-brickcolor-picker':
        return <RobloxBrickColorPicker />;
      case 'fortnite-xp-calculator':
        return <FortniteXpCalculator />;
      case 'fortnite-battle-pass-calculator':
        return <FortniteBattlePassCalculator />;
      case 'fortnite-level-calculator':
        return <FortniteLevelCalculator />;
      case 'fortnite-xp-required-calculator':
        return <FortniteXpRequiredCalculator />;
      case 'fortnite-sensitivity-converter':
        return <FortniteSensitivityConverter />;
      case 'fortnite-edpi-calculator':
        return <FortniteEdpiCalculator />;
      case 'fortnite-damage-calculator':
        return <FortniteDamageCalculator />;
      case 'fortnite-fall-damage-calculator':
        return <FortniteFallDamageCalculator />;
      case 'fortnite-distance-calculator':
        return <FortniteDistanceCalculator />;
      case 'fortnite-session-timer':
        return <FortniteSessionTimer />;
      case 'fortnite-storm-survival-timer':
        return <FortniteStormTimer />;
      case 'fortnite-weapon-dps-calculator':
        return <FortniteWeaponDpsCalculator />;
      case 'fortnite-build-materials-calculator':
        return <FortniteBuildMaterialsCalculator />;
      case 'fortnite-first-shot-bloom-calculator':
        return <FortniteBloomCalculator />;
      case 'pokemon-go-cp-calculator':
        return <PokemonGoCpCalculator />;
      case 'pokemon-go-iv-calculator':
        return <PokemonGoIvCalculator />;
      case 'pokemon-go-evolution-cp-calculator':
        return <PokemonGoEvolutionCpCalculator />;
      case 'pokemon-go-level-calculator':
        return <PokemonGoLevelCalculator />;
      case 'pokemon-go-stardust-calculator':
        return <PokemonGoStardustCalculator />;
      case 'pokemon-go-trade-stardust-calculator':
        return <PokemonGoTradeStardustCalculator />;
      case 'pokemon-go-candy-calculator':
        return <PokemonGoCandyCalculator />;
      case 'pokemon-go-power-up-cost-calculator':
        return <PokemonGoPowerUpCostCalculator />;
      case 'pokemon-go-raid-damage-calculator':
        return <PokemonGoRaidDamageCalculator />;
      case 'pokemon-go-pvp-calculator':
        return <PokemonGoPvpCalculator />;
      case 'pokemon-go-catch-cp-calculator':
        return <PokemonGoCatchCpCalculator />;
      case 'pokemon-go-catch-rate-calculator':
        return <PokemonGoCatchRateCalculator />;
      case 'pokemon-go-evolution-xp-planner':
        return <PokemonGoEvolutionXpPlanner />;
      case 'pokemon-go-mega-energy-calculator':
        return <PokemonGoMegaEnergyCalculator />;
      case 'pokemon-go-buddy-distance-calculator':
        return <PokemonGoBuddyDistanceCalculator />;
      case 'pokemon-go-level-50-max-cp-calculator':
        return <PokemonGoMaxCpCalculator />;
      case 'palworld-breeding-calculator':
        return <PalworldBreedingCalculator />;
      case 'palworld-reverse-breeding-calculator':
        return <PalworldReverseBreedingCalculator />;
      case 'palworld-breeding-path-finder':
        return <PalworldBreedingPathFinder />;
      case 'palworld-iv-calculator':
        return <PalworldIvCalculator />;
      case 'palworld-damage-calculator':
        return <PalworldDamageCalculator />;
      case 'palworld-capture-calculator':
        return <PalworldCaptureCalculator />;
      case 'palworld-work-speed-calculator':
        return <PalworldWorkSpeedCalculator />;
      case 'palworld-base-team-calculator':
        return <PalworldBaseTeamCalculator />;
      case 'palworld-crafting-calculator':
        return <PalworldCraftingCalculator />;
      case 'palworld-material-calculator':
        return <PalworldMaterialCalculator />;
      case 'palworld-condensation-calculator':
        return <PalworldCondensationCalculator />;
      case 'palworld-tech-point-calculator':
        return <PalworldTechPointCalculator />;
      case 'palworld-passive-inheritance-calculator':
        return <PalworldPassiveInheritanceCalculator />;
      case 'palworld-egg-incubation-calculator':
        return <PalworldEggIncubationCalculator />;
      case 'palworld-sanity-food-calculator':
        return <PalworldSanityCalculator />;
      case 'palworld-ranch-drop-calculator':
        return <PalworldRanchCalculator />;
      case 'palworld-pal-soul-statue-calculator':
        return <PalworldSoulStatueCalculator />;
      case 'palworld-passive-skills-stacker':
        return <PalworldPassiveStacker />;
      case 'team-generator':
        return <TeamGenerator />;
      case 'esports-prize-pool-split-calculator':
        return <EsportsPrizePoolSplitCalculator />;
      case 'gaming-decision-wheel':
        return <GamingDecisionWheel />;
      case 'gaming-coin-flip-dice-roller':
        return <CoinFlipDiceRoller />;
      case 'gaming-drop-spot-randomizer':
        return <DropSpotRandomizer />;
      case 'tournament-bracket-generator':
        return <TournamentBracketGenerator />;
      case 'mouse-polling-rate-test':
        return <MousePollingRateTest />;
      case 'true-dpi-analyzer':
        return <TrueDpiAnalyzer />;
      case 'dpi-cm-360-calculator':
        return <DpiCm360Calculator />;
      case 'ttk-time-to-kill-calculator':
        return <TtkCalculator />;
      case 'headshot-percentage-calculator':
        return <HeadshotPercentageCalculator />;
      case 'ads-sensitivity-calculator':
        return <AdsSensitivityCalculator />;
      case 'fov-aspect-ratio-calculator':
        return <FovAspectRatioCalculator />;
      case 'gamer-aspect-ratio-calculator':
        return <GamerAspectRatioCalculator />;
      case 'ping-latency-estimator':
        return <PingLatencyEstimator />;
      case 'genshin-damage-calculator':
        return <GenshinDamageCalculator />;
      case 'genshin-elemental-reaction-calculator':
        return <GenshinReactionCalculator />;
      case 'genshin-ascension-calculator':
        return <GenshinAscensionCalculator />;
      case 'genshin-talent-calculator':
        return <GenshinTalentCalculator />;
      case 'genshin-energy-recharge-calculator':
        return <GenshinEnergyRechargeCalculator />;
      case 'genshin-weapon-enhancement-calculator':
        return <GenshinWeaponEnhancementCalculator />;
      case 'genshin-primogem-wish-income-planner':
        return <GenshinPrimogemWishIncomePlanner />;
      case 'genshin-wish-simulator':
        return <GenshinWishSimulator />;
      case 'genshin-serenitea-pot-calculator':
        return <GenshinSereniteaPotCalculator />;
      case 'helldivers-2-damage-calculator':
        return <HelldiversBreakpointCalculator />;
      case 'helldivers-2-armor-calculator':
        return <HelldiversArmorCalculator />;
      case 'helldivers-2-stratagem-cooldown-calculator':
        return <HelldiversStratagemSyncCalculator />;
      case 'helldivers-2-xp-calculator':
        return <HelldiversXpWarbondCalculator />;
      case 'helldivers-2-dps-calculator':
        return <HelldiversDpsRecoilCalculator />;
      case 'helldivers-2-major-order-tracker':
        return <HelldiversMajorOrderTracker />;
      case 'helldivers-2-sample-calculator':
      case 'helldivers-2-ship-module-calculator':
      case 'helldivers-2-sample-ship-planner':
        return <HelldiversSampleShipPlanner />;
      case 'helldivers-2-ttk-calculator':
        return <HelldiversTtkCalculator />;
      case 'helldivers-2-stratagem-unlock-calculator':
        return <HelldiversStratagemUnlockCalculator />;
      case 'helldivers-2-super-credits-calculator':
        return <HelldiversSuperCreditsCalculator />;
      case 'helldivers-2-warbond-medal-calculator':
        return <HelldiversWarbondMedalCalculator />;
      case 'helldivers-2-enemy-weakness-calculator':
        return <HelldiversEnemyWeaknessCalculator />;
      case 'helldivers-2-armor-tier-list':
        return <HelldiversArmorTierList />;
      case 'helldivers-2-recoil-visualizer':
      case 'helldivers-2-recoil-pattern-visualizer':
        return <HelldiversRecoilVisualizer />;
      case 'ps99-trade-calculator':
      case 'ps99-trade-value-wfl-calculator':
      case 'pet-simulator-99-trade-calculator':
        return <Ps99TradeCalculator />;
      case 'ps99-exclusive-daycare-calculator':
        return <Ps99ExclusiveDaycareCalculator />;
      case 'ps99-enchant-builder':
        return <Ps99EnchantBuilder />;
      case 'ps99-egg-hatching-calculator':
        return <Ps99EggHatchingCalculator />;
      case 'ps99-mastery-calculator':
        return <Ps99MasteryCalculator />;
      case 'ps99-golden-rainbow-calculator':
        return <Ps99GoldenRainbowCalculator />;
      case 'ps99-rap-tracker':
        return <Ps99RapTracker />;
      case 'ps99-clan-battle-calculator':
        return <Ps99ClanBattleCalculator />;
      case 'ps99-diamond-grind-optimizer':
        return <Ps99DiamondGrindOptimizer />;
      case 'pet-sim-fusion-calculator':
        return <PetSimFusionCalculator />;
      case 'tfd-weapon-dps-calculator':
      case 'descendant-module-capacity-weapon-dps-calculator':
      case 'tfd-dps-calculator':
        return <FirstDescendantDpsCalculator />;
      case 'tfd-skill-damage-simulator':
        return <TfdSkillDamageSimulator />;
      case 'tfd-reactor-checker':
        return <TfdReactorChecker />;
      case 'tfd-amorphous-tracker':
        return <TfdAmorphousTracker />;
      case 'tfd-component-optimizer':
        return <TfdComponentOptimizer />;
      case 'tfd-gold-kuiper-calculator':
        return <TfdGoldKuiperCalculator />;
      case 'tfd-invasion-timer':
        return <TfdInvasionTimer />;
      case 'tfd-colossus-weakness-calculator':
        return <TfdColossusWeaknessCalculator />;
      case 'once-human-blueprint-calculator':
      case 'blueprint-star-upgrade-fragment-xp-calculator':
      case 'once-human-blueprint-star-upgrade-fragment-xp-calculator':
        return <OnceHumanBlueprintCalculator />;
      case 'once-human-mystical-crate-map':
        return <OnceHumanMysticalCrateMap />;
      case 'once-human-acid-farm-calculator':
        return <OnceHumanAcidFarmCalculator />;
      case 'once-human-weapon-calibration-tool':
        return <OnceHumanWeaponCalibrationTool />;
      case 'once-human-cradle-override-planner':
        return <OnceHumanCradleOverridePlanner />;
      case 'once-human-deviance-optimizer':
        return <OnceHumanDevianceOptimizer />;
      case 'once-human-memetic-specialization-planner':
        return <OnceHumanMemeticPlanner />;
      case 'once-human-boss-loot-calculator':
        return <OnceHumanBossLootCalculator />;
      case 'wuwa-echo-tuning-evaluator':
        return <WuwaEchoTuningEvaluator />;
      case 'wuwa-pity-pull-planner':
        return <WuwaPityPullPlanner />;
      case 'wuwa-resonance-chain-calculator':
        return <WuwaResonanceChainCalculator />;
      case 'wuwa-ascension-material-calculator':
        return <WuwaAscensionMaterialCalculator />;
      case 'wuwa-shell-credit-optimizer':
        return <WuwaShellCreditOptimizer />;
      case 'wuwa-sonata-synergy-builder':
        return <WuwaSonataSynergyBuilder />;
      case 'wuwa-damage-calculator':
        return <WuwaDamageCalculator />;
      case 'wuwa-convene-simulator':
        return <WuwaConveneSimulator />;
      case 'zzz-drive-disc-optimizer':
      case 'zzz-drive-disc-anomaly-optimizer':
        return <ZzzDriveDiscOptimizer />;
      case 'zzz-polychrome-pity-calculator':
        return <ZzzPolychromePityCalculator />;
      case 'zzz-daze-stun-calculator':
        return <ZzzDazeStunCalculator />;
      case 'zzz-bangboo-synergy-selector':
        return <ZzzBangbooSynergySelector />;
      case 'zzz-inter-knot-battery-planner':
        return <ZzzInterKnotBatteryPlanner />;
      case 'zzz-w-engine-comparison-tool':
        return <ZzzWEngineComparisonTool />;
      case 'zzz-agent-damage-calculator':
        return <ZzzAgentDamageCalculator />;
      case 'zzz-signal-search-simulator':
        return <ZzzSignalSearchSimulator />;
      case 'gacha-gear-substat-optimizer':
      case 'echo-drive-disc-sub-stat-optimizer-pity-tracker':
      case 'wuwa-echo-optimizer':
        return <GachaGearSubstatOptimizer />;
      case 'type-soul-stat-planner':
      case 'type-soul-planner':
        return <TypeSoulStatPlanner />;
      case 'type-soul-stat-tree-allocator':
      case 'stat-build-planner-skill-tree-allocator':
        return <TypeSoulStatTreeAllocator />;
      case 'type-soul-grade-calculator':
        return <TypeSoulGradeCalculator />;
      case 'type-soul-evolution-tracker':
        return <TypeSoulEvolutionTracker />;
      case 'type-soul-raid-drop-checker':
        return <TypeSoulRaidDropChecker />;
      case 'type-soul-clan-buff-simulator':
        return <TypeSoulClanBuffSimulator />;
      case 'type-soul-combo-gauge':
        return <TypeSoulComboGauge />;
      case 'bg3-multiclass-spell-builder':
      case 'multiclass-skill-spell-slot-builder':
        return <Bg3MulticlassSpellBuilder />;
      case 'bg3-dice-probability-calculator':
      case 'dice-roll-advantage-disadvantage-probability-calculator':
      case 'bg3-dice-calculator':
        return <Bg3DiceCalculator />;
      case 'bg3-alchemy-recipe-finder':
      case 'alchemy-crafting-recipe-finder':
        return <Bg3AlchemyRecipeFinder />;
      case 'bg3-companion-approval-tracker':
      case 'companion-approval-romance-tracker':
        return <Bg3CompanionApprovalTracker />;
      case 'bg3-armor-class-optimizer':
      case 'armor-class-ac-saving-throw-optimizer':
        return <Bg3ArmorClassOptimizer />;
      case 'bg3-weapon-action-damage-counter':
      case 'weapon-action-extra-attack-damage-counter':
        return <Bg3WeaponActionDamageCounter />;
      case 'bg3-origin-passive-guide':
      case 'origin-character-passive-modifier-guide':
        return <Bg3OriginPassiveGuide />;
      case 'bg3-character-build-planner':
        return <Bg3CharacterBuildPlanner />;
      case 'lethal-company-quota-calculator':
      case 'scrap-value-quota-survival-optimization-calculator':
      case 'lethal-company-calculator':
        return <LethalCompanyQuotaCalculator />;
      case 'lethal-company-quota-margin-matrix':
        return <LethalCompanyQuotaMarginMatrix />;
      case 'lethal-company-monster-danger-rating':
        return <LethalCompanyMonsterDangerRating />;
      case 'lethal-company-store-budget-planner':
        return <LethalCompanyStoreBudgetPlanner />;
      case 'lethal-company-ship-upgrade-roi':
        return <LethalCompanyShipUpgradeRoi />;
      case 'lethal-company-spooktube-revenue-calculator':
        return <LethalCompanySpookTubeRevenueCalculator />;
      case 'lethal-company-next-quota-predictor':
        return <LethalCompanyNextQuotaPredictor />;
      case 'starfield-ship-builder-calculator':
      case 'ship-modules-cost-cargo-weight-calculator':
        return <StarfieldShipBuilderCalculator />;
      case 'starfield-outpost-supply-planner':
      case 'outpost-resource-supply-line-planner':
        return <StarfieldOutpostSupplyPlanner />;
      case 'starfield-outpost-calculator':
      case 'outpost-production-chain-crafting-calculator':
      case 'starfield-crafting-calculator':
        return <StarfieldOutpostCalculator />;
      case 'starfield-skill-tree-allocator':
      case 'skill-tree-allocation-tool':
        return <StarfieldSkillTreeAllocator />;
      case 'starfield-planet-survey-checklist':
      case 'planet-scan-flora-fauna-completeness-checklist':
        return <StarfieldPlanetSurveyChecklist />;
      case 'starfield-weapon-mod-calculator':
      case 'weapon-modding-damage-multiplier':
        return <StarfieldWeaponModCalculator />;
      case 'starfield-crew-buff-calculator':
      case 'crew-assignment-buff-calculator':
        return <StarfieldCrewBuffCalculator />;
      case 'starfield-outpost-manufacturing-calculator':
        return <StarfieldOutpostManufacturingCalculator />;
      case 'enshrouded-flame-altar-calculator':
      case 'flame-altar-upgrade-cost-calculator':
        return <EnshroudedFlameAltarCalculator />;
      case 'enshrouded-building-block-calculator':
      case 'building-block-material-requirements-tool':
        return <EnshroudedBuildingBlockCalculator />;
      case 'enshrouded-base-calculator':
      case 'survival-base-building-material-requirements-calculator':
      case 'enshrouded-crafting-calculator':
        return <EnshroudedBaseCalculator />;
      case 'enshrouded-survivor-recipe-finder':
      case 'survivor-npc-unlock-recipe-finder':
        return <EnshroudedSurvivorRecipeFinder />;
      case 'enshrouded-comfort-buff-timer':
      case 'comfort-level-rested-buff-timer':
        return <EnshroudedComfortBuffTimer />;
      case 'enshrouded-skill-tree-planner':
      case 'skill-tree-simulator-attribute-points-planner':
        return <EnshroudedSkillTreePlanner />;
      case 'enshrouded-glider-grapple-upgrader':
      case 'glider-grappling-hook-tier-upgrader':
        return <EnshroudedGliderGrappleUpgrader />;
      case 'enshrouded-skill-point-budget-calculator':
        return <EnshroudedSkillPointBudgetCalculator />;
      case 'nightingale-realm-card-crafting-matrix':
      case 'realm-card-crafting-matrix':
        return <NightingaleRealmCardMatrix />;
      case 'nightingale-minor-card-modifier-simulator':
      case 'minor-card-modifier-simulator':
        return <NightingaleMinorCardSimulator />;
      case 'nightingale-gear-score-tier-calculator':
      case 'gear-score-tier-leveling-calculator':
        return <NightingaleGearScoreCalculator />;
      case 'nightingale-resource-stats-optimizer':
      case 'resource-inherent-stats-optimizer':
        return <NightingaleResourceStatsOptimizer />;
      case 'nightingale-essence-trader-planner':
      case 'essence-trader-inventory-currency-planner':
        return <NightingaleEssenceTraderPlanner />;
      case 'crk-team-builder':
      case 'cookie-run-kingdom-team-builder':
        return <CrkTeamBuilderTool />;
      case 'crk-topping-optimizer':
      case 'cookie-run-kingdom-topping-optimizer':
        return <CrkToppingOptimizerTool />;
      case 'crk-production-chain-planner':
      case 'cookie-run-kingdom-production-chain-planner':
        return <CrkProductionChainPlannerTool />;
      case 'crk-upgrade-planner':
      case 'cookie-run-kingdom-upgrade-planner':
        return <CrkUpgradePlannerTool />;
      case 'crk-pity-planner':
      case 'cookie-run-kingdom-pity-planner':
        return <CrkPityPlannerTool />;
      case 'crk-event-timers':
      case 'cookie-run-kingdom-event-timers':
        return <CrkEventTimersTool />;
      case 'afkj-daily-boss-planner':
      case 'afkj-boss-team-planner':
      case 'daily-boss-team-planner':
        return <AfkjBossTeamPlannerTool />;
      case 'afkj-ascension-planner':
      case 'ascension-planner':
        return <AfkjAscensionPlannerTool />;
      case 'afkj-resource-planner':
      case 'resource-planner':
        return <AfkjResourcePlannerTool />;
      case 'afkj-summon-planner':
      case 'summon-planner':
        return <AfkjSummonPlannerTool />;
      case 'afkj-team-builder':
      case 'team-builder':
        return <AfkjTeamBuilderTool />;
      case 'afkj-season-tracker':
      case 'season-tracker':
        return <AfkjSeasonTrackerTool />;
      case 'mogo-sticker-tracker':
      case 'monopoly-go-sticker-tracker':
        return <MogoStickerTrackerTool />;
      case 'mogo-trade-matching':
      case 'monopoly-go-trade-matching':
        return <MogoTradeMatchingTool />;
      case 'mogo-free-dice-links':
      case 'monopoly-go-free-dice-links':
        return <MogoFreeDiceLinksTool />;
      case 'mogo-event-timers':
      case 'monopoly-go-event-timers':
        return <MogoEventTimersTool />;
      case 'mogo-shield-finder':
      case 'monopoly-go-shield-finder':
        return <MogoShieldFinderTool />;
      case 'mogo-upgrade-cost-planner':
      case 'monopoly-go-upgrade-cost-planner':
        return <MogoUpgradeCostPlannerTool />;
      case 'monopoly-go-dice-goal-calculator':
        return <MonopolyGoDiceGoalCalculator />;
      case 'sk-damage-calc':
        return <SkDamageCalculator />;
      case 'sk-gear-manager':
        return <SkGearManager />;
      case 'sk-team-builder':
        return <SkTeamBuilder />;
      case 'sk-ruby-calc':
        return <SkRubyCalculator />;
      case 'sk-shop-optimizer':
        return <SkShopOptimizer />;
      case 'sk-gacha-planner':
        return <SkGachaPlanner />;
      case 'cm-village-calculator':
        return <CmVillageCalculator />;
      case 'cm-free-spin-links':
        return <CmFreeSpinLinks />;
      case 'cm-card-tracker':
        return <CmCardTracker />;
      case 'cm-event-planner':
        return <CmEventPlanner />;
      case 'cm-pet-timer':
        return <CmPetTimer />;
      case 'grow-a-garden-crop-value-calculator':
        return <GrowAGardenCropValueCalculator />;
      case 'grow-a-garden-mutation-calculator':
        return <GrowAGardenMutationCalculator />;
      case 'grow-a-garden-egg-hatching-calculator':
        return <GrowAGardenEggHatchingCalculator />;
      case 'grow-a-garden-trade-calculator':
        return <GrowAGardenTradeCalculator />;
      case 'grow-a-garden-stock-timer':
        return <GrowAGardenStockTimer />;
      case 'grow-a-garden-pet-age-weight-calculator':
        return <GrowAGardenPetAgeWeightCalculator />;
      case 'gta-online-nightclub-profit-calculator':
        return <GtaOnlineNightclubProfitCalculator />;
      case 'gta-online-acid-lab-profit-calculator':
        return <GtaOnlineAcidLabProfitCalculator />;
      case 'gta-online-cayo-perico-payout-calculator':
        return <GtaOnlineCayoPericoPayoutCalculator />;
      case 'gta-online-heist-split-calculator':
        return <GtaOnlineHeistSplitCalculator />;
      case 'gta-online-business-roi-calculator':
        return <GtaOnlineBusinessRoiCalculator />;
      case 'gta-online-cooldown-planner':
        return <GtaOnlineCooldownPlanner />;
      case 'gta-online-bunker-profit-calculator':
        return <GtaOnlineBunkerProfitCalculator />;
      case 'gta-online-mc-business-profit-calculator':
        return <GtaOnlineMcBusinessProfitCalculator />;
      case 'gta-online-special-cargo-crate-value-calculator':
        return <GtaOnlineSpecialCargoCrateValueCalculator />;
      case 'gta-online-hangar-cargo-calculator':
        return <GtaOnlineHangarCargoCalculator />;
      case 'gta-online-vehicle-cargo-calculator':
        return <GtaOnlineVehicleCargoCalculator />;
      case 'gta-6-cheat-code-finder':
        return <Gta6CheatCodeFinder />;
      case 'honkai-star-rail-warp-simulator':
        return <HsrWarpSimulator />;
      case 'honkai-star-rail-pity-calculator':
        return <HsrPityCalculator />;
      case 'honkai-star-rail-stellar-jade-planner':
        return <HsrStellarJadePlanner />;
      case 'honkai-star-rail-speed-calculator':
        return <HsrSpeedCalculator />;
      case 'honkai-star-rail-damage-calculator':
        return <HsrDamageCalculator />;
      case 'honkai-star-rail-relic-scorer':
        return <HsrRelicScorer />;
      case 'pokemon-catch-rate-calculator':
        return <PokemonCatchRateCalculator />;
      case 'pokemon-damage-calculator':
        return <PokemonDamageCalculator />;
      case 'pokemon-stat-calculator':
        return <PokemonStatCalculator />;
      case 'pokemon-type-effectiveness-calculator':
        return <PokemonTypeEffectivenessCalculator />;
      case 'pokemon-team-type-coverage-checker':
        return <PokemonTeamTypeCoverageChecker />;
      case 'pokemon-shiny-odds-calculator':
        return <PokemonShinyOddsCalculator />;
      case 'pokemon-ev-calculator':
        return <PokemonEvCalculator />;
      case 'pokemon-experience-calculator':
        return <PokemonExperienceCalculator />;
      case 'osrs-skill-xp-calculator':
        return <OsrsSkillXpCalculator />;
      case 'osrs-combat-level-calculator':
        return <OsrsCombatLevelCalculator />;
      case 'osrs-max-hit-calculator':
        return <OsrsMaxHitCalculator />;
      case 'osrs-dps-calculator':
        return <OsrsDpsCalculator />;
      case 'osrs-prayer-calculator':
        return <OsrsPrayerCalculator />;
      case 'osrs-slayer-points-calculator':
        return <OsrsSlayerPointsCalculator />;
      case 'osrs-drop-rate-calculator':
        return <OsrsDropRateCalculator />;
      case 'osrs-pet-chance-calculator':
        return <OsrsPetChanceCalculator />;
      case 'osrs-herblore-calculator':
        return <OsrsHerbloreCalculator />;
      case 'osrs-construction-calculator':
        return <OsrsConstructionCalculator />;
      case 'osrs-runecrafting-calculator':
        return <OsrsRunecraftingCalculator />;
      case 'osrs-wintertodt-calculator':
        return <OsrsWintertodtCalculator />;
      case 'osrs-raid-purple-chance-calculator':
        return <OsrsRaidPurpleChanceCalculator />;
      case 'osrs-ranged-max-hit-calculator':
        return <OsrsRangedMaxHitCalculator />;
      case 'osrs-magic-max-hit-calculator':
        return <OsrsMagicMaxHitCalculator />;
      case 'osrs-dps-comparison':
        return <OsrsDpsComparison />;
      case 'osrs-ge-tax-calculator':
        return <OsrsGeTaxCalculator />;
      case 'osrs-drop-simulator':
        return <OsrsDropSimulator />;
      case 'osrs-farming-planner':
        return <OsrsFarmingPlanner />;
      case 'osrs-farming-tick-timer':
        return <OsrsFarmingTickTimer />;
      case 'osrs-birdhouse-calculator':
        return <OsrsBirdhouseCalculator />;
      case 'osrs-quest-requirements-checker':
        return <OsrsQuestRequirementsChecker />;
      case 'pubg-mobile-sensitivity-generator':
        return <PubgMobileSensitivityGenerator />;
      case 'pubg-mobile-sensitivity-converter':
        return <PubgMobileSensitivityConverter />;
      case 'pubg-mobile-emulator-sensitivity-converter':
        return <PubgMobileEmulatorSensitivityConverter />;
      case 'pubg-mobile-nickname-generator':
        return <PubgMobileNicknameGenerator />;
      case 'pubg-mobile-clan-name-generator':
        return <PubgMobileClanNameGenerator />;
      case 'pubg-mobile-uc-converter':
        return <PubgMobileUcConverter />;
      case 'pubg-mobile-uc-pack-optimizer':
        return <PubgMobileUcPackOptimizer />;
      case 'pubg-mobile-gun-lab-calculator':
        return <PubgMobileGunLabCalculator />;
      case 'pubg-mobile-damage-calculator':
        return <PubgMobileDamageCalculator />;
      case 'pubg-mobile-weapon-duel':
        return <PubgMobileWeaponDuel />;
      case 'pubg-mobile-kd-calculator':
        return <PubgMobileKdCalculator />;
      case 'pubg-mobile-rank-points-planner':
        return <PubgMobileRankPointsPlanner />;
      case 'pubg-mobile-lucky-spin-simulator':
        return <PubgMobileLuckySpinSimulator />;
      case 'free-fire-sensitivity-generator':
        return <FreeFireSensitivityGenerator />;
      case 'free-fire-headshot-sensitivity-tuner':
        return <FreeFireSensitivityGenerator initialFocusTuner />;
      case 'free-fire-sensitivity-scale-converter':
        return <FreeFireSensitivityScaleConverter />;
      case 'free-fire-device-sensitivity-converter':
        return <FreeFireDeviceSensitivityConverter />;
      case 'free-fire-evo-gun-token-calculator':
        return <FreeFireEvoGunTokenCalculator />;
      case 'free-fire-diamonds-money-converter':
        return <FreeFireDiamondsMoneyConverter />;
      case 'free-fire-diamond-cost-calculator':
        return <FreeFireDiamondCostCalculator />;
      case 'free-fire-diamond-pack-optimizer':
        return <FreeFireDiamondPackOptimizer />;
      case 'free-fire-nickname-generator':
        return <FreeFireNicknameGenerator />;
      case 'free-fire-guild-name-generator':
        return <FreeFireGuildNameGenerator />;
      case 'free-fire-damage-ttk-calculator':
        return <FreeFireDamageTtkCalculator />;
      case 'free-fire-weapon-comparison':
        return <FreeFireWeaponComparison />;
      case 'free-fire-kd-stats-calculator':
        return <FreeFireKdStatsCalculator />;
      case 'free-fire-evo-vault-spin-simulator':
        return <FreeFireEvoVaultSpinSimulator />;
      case 'free-fire-rank-push-planner':
        return <FreeFireRankPushPlanner />;
      case 'lol-rp-to-usd-converter':
        return <LolRpToUsdConverter />;
      case 'lol-lp-calculator':
        return <LolLpCalculator />;
      case 'lol-rank-decay-calculator':
        return <LolRankDecayCalculator />;
      case 'lol-champion-mastery-calculator':
        return <LolChampionMasteryCalculator />;
      case 'lol-account-level-calculator':
        return <LolAccountLevelCalculator />;
      case 'lol-ability-haste-calculator':
        return <LolAbilityHasteCalculator />;
      case 'lol-damage-calculator':
        return <LolDamageCalculator />;
      case 'lol-movement-speed-calculator':
        return <LolMovementSpeedCalculator />;
      case 'lol-objective-timer':
        return <LolObjectiveTimer />;
      case 'lol-jungle-timer':
        return <LolJungleTimer />;
      case 'lol-summoner-spell-timer':
        return <LolSummonerSpellTimer />;
      case 'lol-blue-essence-planner':
        return <LolBlueEssencePlanner />;
      case 'lol-battle-pass-planner':
        return <LolBattlePassPlanner />;
      case 'lol-hextech-chest-simulator':
        return <LolHextechChestSimulator />;
      case 'lol-cs-calculator':
        return <LolCsCalculator />;
      case 'lol-win-rate-calculator':
        return <LolWinRateCalculator />;
      case 'lol-role-quest-calculator':
        return <LolRoleQuestCalculator />;
      case 'lol-honor-calculator':
        return <LolHonorCalculator />;
      case 'lol-dodge-penalty-checker':
        return <LolDodgePenaltyChecker />;
      case 'lol-random-champion-generator':
        return <LolRandomChampionGenerator />;
      case 'lol-champion-quiz':
        return <LolChampionQuiz />;
      case 'lol-name-generator':
        return <LolNameGenerator />;
      case 'valorant-vp-to-usd-converter':
        return <ValorantVpConverter />;
      case 'valorant-rr-calculator':
        return <ValorantRrCalculator />;
      case 'valorant-account-level-calculator':
        return <ValorantAccountLevelCalculator />;
      case 'valorant-sensitivity-converter':
        return <ValorantSensitivityConverter />;
      case 'valorant-edpi-calculator':
        return <ValorantEdpiCalculator />;
      case 'valorant-crosshair-builder':
        return <ValorantCrosshairBuilder />;
      case 'valorant-economy-planner':
        return <ValorantEconomyPlanner />;
      case 'valorant-economy-calculator':
        return <ValorantEconomyCalculator />;
      case 'valorant-spike-timer':
        return <ValorantSpikeTimer />;
      case 'valorant-ultimate-point-tracker':
        return <ValorantUltimatePointTracker />;
      case 'valorant-battle-pass-planner':
        return <ValorantBattlePassPlanner />;
      case 'valorant-radianite-planner':
        return <ValorantRadianitePlanner />;
      case 'valorant-kingdom-credits-planner':
        return <ValorantKingdomCreditsPlanner />;
      case 'valorant-damage-calculator':
        return <ValorantDamageCalculator />;
      case 'valorant-win-rate-calculator':
        return <ValorantWinRateCalculator />;
      case 'valorant-random-agent-generator':
        return <ValorantRandomAgentGenerator />;
      case 'valorant-agent-quiz':
        return <ValorantAgentQuiz />;
      case 'valorant-name-generator':
        return <ValorantNameGenerator />;
      case 'cs2-crosshair-builder':
        return <Cs2CrosshairBuilder />;
      case 'cs2-sensitivity-converter':
        return <Cs2SensitivityConverter />;
      case 'cs2-edpi-calculator':
        return <Cs2EdpiCalculator />;
      case 'cs2-viewmodel-generator':
        return <Cs2ViewmodelGenerator />;
      case 'cs2-fov-calculator':
        return <Cs2FovCalculator />;
      case 'cs2-economy-planner':
        return <Cs2EconomyPlanner />;
      case 'cs2-premier-rating-planner':
        return <Cs2PremierRatingPlanner />;
      case 'cs2-launch-options-generator':
        return <Cs2LaunchOptionsGenerator />;
      case 'cs2-bind-generator':
        return <Cs2BindGenerator />;
      case 'cs2-practice-config-generator':
        return <Cs2PracticeConfigGenerator />;
      case 'cs2-bomb-timer':
        return <Cs2BombTimer />;
      case 'cs2-damage-calculator':
        return <Cs2DamageCalculator />;
      case 'cs2-win-rate-calculator':
        return <Cs2WinRateCalculator />;
      case 'cs2-random-map-generator':
        return <Cs2RandomMapGenerator />;
      case 'cs2-role-quiz':
        return <Cs2RoleQuiz />;
      case 'cs2-name-generator':
        return <Cs2NameGenerator />;
      case 'cs2-trade-up-calculator':
        return <Cs2TradeUpCalculator />;
      case 'cod-sensitivity-converter':
        return <CodSensitivityConverter />;
      case 'cod-edpi-calculator':
        return <CodEdpiCalculator />;
      case 'cod-ads-sensitivity-calculator':
        return <CodAdsSensitivityCalculator />;
      case 'cod-sensitivity-finder':
        return <CodSensitivityFinder />;
      case 'cod-fov-calculator':
        return <CodFovCalculator />;
      case 'cod-ttk-calculator':
        return <CodTtkCalculator />;
      case 'cod-xp-prestige-planner':
        return <CodXpPrestigePlanner />;
      case 'cod-battle-pass-planner':
        return <CodBattlePassPlanner />;
      case 'cod-points-calculator':
        return <CodPointsCalculator />;
      case 'cod-zombies-upgrade-planner':
        return <CodZombiesUpgradePlanner />;
      case 'cod-zombies-essence-estimator':
        return <CodZombiesEssenceEstimator />;
      case 'cod-random-loadout-generator':
        return <CodRandomLoadoutGenerator />;
      case 'cod-win-rate-kd-calculator':
        return <CodWinRateKdCalculator />;
      case 'cod-name-generator':
        return <CodNameGenerator />;
      case 'cod-playstyle-quiz':
        return <CodPlaystyleQuiz />;
      case 'eafc-chemistry-calculator':
        return <EafcChemistryCalculator />;
      case 'eafc-chemistry-style-picker':
        return <EafcChemistryStylePicker />;
      case 'eafc-sbc-squad-rating-calculator':
        return <EafcSbcSquadRatingCalculator />;
      case 'eafc-fc-points-calculator':
        return <EafcFcPointsCalculator />;
      case 'eafc-season-pass-planner':
        return <EafcSeasonPassPlanner />;
      case 'eafc-champions-planner':
        return <EafcChampionsPlanner />;
      case 'eafc-skill-moves-finder':
        return <EafcSkillMovesFinder />;
      case 'eafc-player-comparison':
        return <EafcPlayerComparison />;
      case 'eafc-win-rate-calculator':
        return <EafcWinRateCalculator />;
      case 'eafc-random-squad-builder':
        return <EafcRandomSquadBuilder onNavigate={onNavigate} />;
      case 'eafc-evolution-tracker':
        return <EafcEvolutionTracker />;
      case 'eafc-name-generator':
        return <EafcNameGenerator />;
      case 'eafc-playstyle-quiz':
        return <EafcPlaystyleQuiz />;
      case 'mouse-dpi-analyzer':
        return <MouseDpiAnalyzer />;
      case 'cps-test':
        return <CpsTest />;
      case 'cps-click-speed-test':
        return <CpsClickSpeedTest />;
      case 'double-click-test':
        return <DoubleClickTest />;
      case 'polling-rate-test':
        return <PollingRateTest />;
      case 'reaction-time-test':
        return <ReactionTimeTest />;
      case 'reaction-time-benchmark':
        return <ReactionTimeBenchmark />;
      case 'keyboard-ghosting-test':
        return <KeyboardGhostingTest />;
      case 'keyboard-tester':
        return <KeyboardTester />;
      case 'monitor-hz-test':
        return <MonitorHzTest />;
      case 'frame-skipping-test':
        return <FrameSkippingTest />;
      case 'dead-pixel-test':
        return <DeadPixelTest />;
      case 'mic-test':
        return <MicTest />;
      case 'camera-test':
        return <CameraTest />;
      case 'speaker-test':
        return <SpeakerTest />;
      case 'game-compatibility-checker':
        return <GameCompatibilityChecker />;
      case 'game-storage-planner':
        return <GameStoragePlanner />;
      case 'download-time-calculator':
        return <DownloadTimeCalculator />;
      case 'fov-converter':
        return <FovConverter />;
      case 'gamepad-tester':
        return <GamepadTester />;
      case 'stick-drift-test':
        return <StickDriftTest />;
      case 'controller-vibration-test':
        return <ControllerVibrationTest />;
      case 'aim-trainer':
        return <AimTrainer />;
      case 'crosshair-generator':
        return <CrosshairGenerator />;
      case 'perler-bead-pattern-maker':
        return <PerlerBeadPatternMaker />;
      case 'cross-stitch-pattern-maker':
        return <CrossStitchPatternMaker />;
      case 'gaming-clan-logo-maker':
        return <GamingClanLogoMaker />;
      case 'dota2-mmr-rank-calculator':
        return <Dota2MmrRankCalculator />;
      case 'dota2-hero-counter-picker':
        return <Dota2HeroCounterPicker />;
      case 'dota2-draft-simulator':
        return <Dota2DraftSimulator />;
      case 'dota2-item-build-planner':
        return <Dota2ItemBuildPlanner />;
      case 'dota2-damage-calculator':
        return <Dota2DamageCalculator />;
      case 'dota2-attribute-stats-calculator':
        return <Dota2AttributeStatsCalculator />;
      case 'dota2-roshan-timer':
        return <Dota2RoshanTimer />;
      case 'dota2-buyback-calculator':
        return <Dota2BuybackCalculator />;
      case 'dota2-xp-level-calculator':
        return <Dota2XpLevelCalculator />;
      case 'dota2-last-hit-trainer':
        return <Dota2LastHitTrainer />;
      case 'dota2-ward-timer':
        return <Dota2WardTimer />;
      case 'dota2-creep-stack-timer':
        return <Dota2CreepStackTimer />;
      case 'dota2-comeback-gold-calculator':
        return <Dota2ComebackGoldCalculator />;
      case 'dota2-random-hero-generator':
        return <Dota2RandomHeroGenerator />;
      case 'dota2-hero-comparison':
        return <Dota2HeroComparison />;
      case 'apex-ranked-points-calculator':
        return <ApexRankedPointsCalculator />;
      case 'apex-weapon-ttk-calculator':
        return <ApexWeaponTtkCalculator />;
      case 'apex-sensitivity-converter':
        return <ApexSensitivityConverter />;
      case 'apex-pack-heirloom-calculator':
        return <ApexPackHeirloomCalculator />;
      case 'apex-weapon-comparison':
        return <ApexWeaponComparison />;
      case 'apex-legend-team-builder':
        return <ApexLegendTeamBuilder />;
      case 'apex-ring-timer':
        return <ApexRingTimer />;
      case 'apex-evo-shield-calculator':
        return <ApexEvoShieldCalculator />;
      case 'apex-superglide-trainer':
        return <ApexSuperglideTrainer />;
      case 'apex-random-legend-generator':
        return <ApexRandomLegendGenerator />;
      case 'apex-crafting-planner':
        return <ApexCraftingPlanner />;
      case 'apex-rank-distribution':
        return <ApexRankDistribution />;
      case 'rocket-league-rank-calculator':
        return <RocketLeagueRankCalculator />;
      case 'rocket-league-camera-settings':
        return <RocketLeagueCameraSettings />;
      case 'rocket-league-sensitivity-converter':
        return <RocketLeagueSensitivityConverter />;
      case 'rocket-league-hitbox-comparison':
        return <RocketLeagueHitboxComparison />;
      case 'rocket-league-car-comparison':
        return <RocketLeagueCarComparison />;
      case 'rocket-league-boost-pad-timer':
        return <RocketLeagueBoostPadTimer />;
      case 'rocket-league-xp-level-calculator':
        return <RocketLeagueXpLevelCalculator />;
      case 'rocket-league-random-car-generator':
        return <RocketLeagueRandomCarGenerator />;
      case 'rocket-league-rank-distribution':
        return <RocketLeagueRankDistribution />;
      case 'rocket-league-shot-placement-trainer':
        return <RocketLeagueShotPlacementTrainer />;
      case 'brawl-stars-trophy-planner':
        return <BrawlStarsTrophyPlanner />;
      case 'brawl-stars-brawler-counter-picker':
        return <BrawlStarsBrawlerCounterPicker />;
      case 'brawl-stars-team-builder':
        return <BrawlStarsTeamBuilder />;
      case 'brawl-stars-upgrade-calculator':
        return <BrawlStarsUpgradeCalculator />;
      case 'brawl-stars-mastery-calculator':
        return <BrawlStarsMasteryCalculator />;
      case 'brawl-stars-random-brawler-generator':
        return <BrawlStarsRandomBrawlerGenerator />;
      case 'brawl-stars-brawler-comparison':
        return <BrawlStarsBrawlerComparison />;
      case 'brawl-stars-gem-calculator':
        return <BrawlStarsGemCalculator />;
      case 'brawl-stars-hypercharge-planner':
        return <BrawlStarsHyperchargePlanner />;
      case 'brawl-stars-win-streak-calculator':
        return <BrawlStarsWinStreakCalculator />;
      default:
        return <ModularGamingTool tool={tool} />;
    }
  };

  const gamePath = game ? getGamePath(game.id) : getGamePath(tool.gameId);

  const breadcrumbs = [
    ...(game
      ? [{ name: game.name, path: gamePath }]
      : [
          tool.gameId === 'pc-tools'
            ? { name: 'PC Tools', path: '/pc-tools' }
            : tool.gameId === 'device-testers'
            ? { name: 'Device Testers', path: '/device-testers' }
            : tool.gameId === 'creator-tools'
            ? { name: 'Creator Tools', path: '/creator-tools' }
            : { name: 'Tools', path: '/tools' }
        ]),
    ...(category && tool.gameId !== 'creator-tools'
      ? [{ name: category.name, path: `/categories?cat=${category.id}` }]
      : []),
    { name: tool.name, path: `/tools/${tool.slug}` }
  ];

  const relatedTools = useMemo(() => {
    const allowCrossHub = tool.gameId === 'creator-tools';
    const specificSameHub = tool.relatedToolIds
      .map(id => TOOLS.find(t => t.id === id))
      .filter((t): t is ToolItem => Boolean(t && t.id !== tool.id && (allowCrossHub || t.gameId === tool.gameId)));
    const sameGame = TOOLS.filter(
      t =>
        t.id !== tool.id &&
        !specificSameHub.some(s => s.id === t.id) &&
        (allowCrossHub ? (t.creatorHub === true || t.gameId === 'creator-tools') : t.gameId === tool.gameId)
    );
    const sameHubTools = [...specificSameHub, ...sameGame];
    if (sameHubTools.length >= 4) {
      return sameHubTools.slice(0, 10);
    }

    const fallbackHubMap: Record<string, string[]> = {
      gta6: ['gtaonline'],
      esports: ['general', 'fps'],
      general: ['esports', 'fps'],
      'pc-tools': ['device-testers'],
    };
    const specificCrossHub = tool.relatedToolIds
      .map(id => TOOLS.find(t => t.id === id))
      .filter((t): t is ToolItem => Boolean(t && t.id !== tool.id && !sameHubTools.some(s => s.id === t.id)));
    const fallbackHubIds = fallbackHubMap[tool.gameId] || ['general', 'esports', 'fps'];
    const fallbackPool = TOOLS.filter(
      t =>
        t.id !== tool.id &&
        !sameHubTools.some(s => s.id === t.id) &&
        !specificCrossHub.some(s => s.id === t.id) &&
        fallbackHubIds.includes(t.gameId)
    );
    return [...sameHubTools, ...specificCrossHub, ...fallbackPool].slice(0, 4);
  }, [tool]);

  const gameCodesEntry = useMemo(
    () => (game ? CODES_PAGES.find(c => c.gameHubPath === `/games/${game.slug}`) : undefined),
    [game]
  );

  const gameQaHub = useMemo(
    () => (game ? getQaGames().find(q => q.slug === game.slug) : undefined),
    [game]
  );

  const hubDisplayName =
    tool.gameId === 'pc-tools'
      ? 'PC Tools'
      : tool.gameId === 'device-testers'
      ? 'Device Testers'
      : tool.gameId === 'creator-tools'
      ? 'Creator Tools'
      : game?.name || 'Gaming';

  const handleSpaNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  // Sibling tools in the same game (or Creator Tools hub) for the Hub linking module
  const gameTools = useMemo(() => {
    if (tool.gameId === 'creator-tools') {
      return TOOLS.filter(t => (t.creatorHub === true || t.gameId === 'creator-tools') && t.id !== tool.id).slice(0, 6);
    }
    const sameGameTools = TOOLS.filter(t => t.gameId === tool.gameId && t.id !== tool.id);
    if (sameGameTools.length >= 4) {
      return sameGameTools.slice(0, 6);
    }
    return relatedTools.slice(0, 4);
  }, [tool.gameId, tool.id, relatedTools]);

  // Enhanced SEO Content: lazy-loaded asynchronously so the calculator renders immediately
  const [seoModule, setSeoModule] = useState<typeof import('../utils/toolSeoContent') | null>(null);

  useEffect(() => {
    let cancelled = false;
    import('../utils/toolSeoContent').then((mod) => {
      if (!cancelled) {
        setSeoModule(mod);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const workedExamples: ToolWorkedExample[] = useMemo(
    () => (seoModule ? seoModule.getToolWorkedExamples(tool) : []),
    [seoModule, tool]
  );
  const deepDive: ToolDeepDive | null = useMemo(
    () => (seoModule ? seoModule.getToolDeepDive(tool) : null),
    [seoModule, tool]
  );
  const enhancedFaqs: EnhancedToolFaq[] = useMemo(
    () => (seoModule ? seoModule.getEnhancedToolFaqs(tool) : tool.faqs || []),
    [seoModule, tool]
  );
  const enhancedTitle = useMemo(() => {
    if (seoModule) return seoModule.getEnhancedToolSeoTitle(tool);
    if (tool.seoTitle && tool.seoTitle.includes('–')) return tool.seoTitle;
    const gamePrefix = game ? `${game.name} ` : '';
    const cleanName = tool.name.replace(gamePrefix, '').trim();
    return `${gamePrefix}${cleanName} Calculator – Interactive ${tool.badge || 'Precision'} Utility`;
  }, [seoModule, tool, game]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <>
      <SEOHead
        title={enhancedTitle}
        description={tool.metaDescription}
        canonicalPath={tool.canonicalPath}
        tool={tool}
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10">
        <div className="flex flex-col gap-6 md:grid md:grid-cols-12 md:gap-x-6 lg:gap-x-8 md:gap-y-10 items-start relative">
        {/* Placement: Tool Top Banner Ad (below tool card on mobile, top of page on desktop) */}
        <div className="w-full md:col-span-12 order-2 md:order-1">
          <AdLayout.ToolTop />
        </div>

        {/* Breadcrumb & Quick Back Navigation */}
        <div className="w-full md:col-span-12 order-1 md:order-2 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
            <button
              onClick={() => onNavigate(gamePath || '/tools')}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[rgba(139,92,246,0.5)] text-[var(--text-soft)] hover:text-white flex items-center gap-1.5 transition-all cursor-pointer flex-shrink-0"
              title="Go back to previous page or game hub"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {(game || isCreatorTool(tool) || tool.gameId === 'pc-tools' || tool.gameId === 'device-testers') && (
                  <a
                    href={gamePath}
                    onClick={(e) => handleSpaNav(e, gamePath)}
                    className="text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--accent)] font-mono transition-colors flex items-center gap-1.5 no-underline"
                  >
                    {isCreatorTool(tool) ? (
                      <CreatorToolIcon iconName={tool.icon} className="w-4 h-4 text-[var(--primary-light)]" />
                    ) : game ? (
                      getGameIcon(game.id, 'w-4 h-4')
                    ) : (
                      <Cpu className="w-4 h-4 text-[var(--primary-light)]" />
                    )}
                    <span>{game?.name || hubDisplayName}</span>
                  </a>
                )}
                {category && (
                  <>
                    <span className="text-[var(--muted)]">·</span>
                    <a
                      href={`/categories?cat=${category.id}`}
                      onClick={(e) => handleSpaNav(e, `/categories?cat=${category.id}`)}
                      className="text-xs font-medium text-[var(--muted)] hover:text-[var(--accent)] transition-colors no-underline"
                    >
                      {category.name}
                    </a>
                  </>
                )}
                {tool.badge && (
                  <>
                    <span className="text-[var(--muted)]">·</span>
                    <span className="text-xs font-mono text-[var(--primary-light)]">
                      {tool.badge}
                    </span>
                  </>
                )}
              </div>

              {/* One Clear H1 for SEO with Icon */}
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3 sm:gap-3.5 flex-wrap">
                {(game || isCreatorTool(tool)) && (
                  <span className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-md inline-flex items-center justify-center shrink-0">
                    {isCreatorTool(tool) ? (
                      <CreatorToolIcon iconName={tool.icon} className="w-7 h-7 sm:w-8 sm:h-8 text-[var(--primary-light)]" />
                    ) : (
                      getGameIcon(game!.id, 'w-7 h-7 sm:w-8 sm:h-8')
                    )}
                  </span>
                )}
                <span>{tool.h1}</span>
              </h1>

              <p className="text-xs sm:text-sm text-[var(--muted)] mt-2 max-w-3xl leading-relaxed">
                {tool.description}
              </p>
            </div>

            {/* Right Share button */}
            <div className="flex flex-row sm:flex-col items-start sm:items-end justify-end gap-2 flex-shrink-0">
              <button
                onClick={handleShare}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] flex items-center gap-1.5 transition-colors"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Share2 className="w-3.5 h-3.5" />}
                {copiedLink ? 'Link Copied!' : 'Share Tool'}
              </button>
            </div>
          </div>
        </div>

        {/* Main Column: Calculator + Explanations + FAQs (7-8 cols on desktop/tablet) */}
        <div className="contents md:block md:col-span-7 lg:col-span-8 md:space-y-8 min-w-0 md:order-3">
          {/* The Interactive Tool Container */}
          <div className="order-1 md:order-2">
            <div className="bg-[var(--surface)] border border-[var(--border)] border-t-[3px] border-t-[var(--primary)] rounded-[var(--radius)] p-6">
              <React.Suspense fallback={
                <div className="bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-4 animate-pulse">
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[rgba(139,92,246,0.2)] border border-[rgba(139,92,246,0.3)] flex items-center justify-center text-[var(--primary-light)] font-bold">⚡</div>
                      <div className="space-y-1.5">
                        <div className="h-4 bg-[var(--border)] rounded w-44"></div>
                        <div className="h-3 bg-[var(--border)] rounded w-32"></div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[var(--accent)] bg-[rgba(34,211,238,0.1)] px-2.5 py-1 rounded border border-[rgba(34,211,238,0.2)]">Loading Engine</span>
                  </div>
                  <div className="space-y-3 pt-2">
                    <div className="h-11 bg-[var(--bg)] rounded-xl border border-[var(--border)]"></div>
                    <div className="h-11 bg-[var(--bg)] rounded-xl border border-[var(--border)]"></div>
                  </div>
                </div>
              }>
                {renderToolComponent()}
              </React.Suspense>
            </div>

            {/* Placement 2: Tool After Result Banner */}
            <AdLayout.ToolAfterResult />
          </div>

          <div className="order-3 space-y-8">
            {/* Step-by-Step How To Guide */}
            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
                <BookOpen className="w-5 h-5 text-[var(--primary-light)]" />
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  How to Use the {tool.name}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {tool.howToGuide.overview}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tool.howToGuide.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex gap-3.5"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] text-[var(--primary-light)] font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-[var(--text)] mb-1">
                        {step.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)] leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Formula & Algorithm Explained Section */}
            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
                <Binary className="w-5 h-5 text-[var(--accent)]" />
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {tool.formulaExplained.title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed whitespace-pre-line">
                {tool.formulaExplained.details}
              </p>

              {tool.formulaExplained.mathSnippet && (
                <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5 font-mono text-xs text-[var(--accent)] overflow-x-auto">
                  <code>{tool.formulaExplained.mathSnippet}</code>
                </div>
              )}
            </section>

            {/* 3 to 5 Worked Real-World Examples & Scenarios */}
            {workedExamples && workedExamples.length > 0 && (
              <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
                  <Calculator className="w-5 h-5 text-[var(--primary-light)]" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Worked Examples & Real-World Scenarios ({workedExamples.length})
                  </h2>
                </div>

                <div className="space-y-5">
                  {workedExamples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3.5 hover:border-[var(--primary)] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] text-[var(--primary-light)] text-xs flex items-center justify-center font-mono">
                            {idx + 1}
                          </span>
                          {ex.title}
                        </h3>
                      </div>

                      <p className="text-xs text-[var(--muted)] leading-relaxed">
                        <strong className="text-[var(--text-soft)]">Scenario: </strong>
                        {ex.scenario}
                      </p>

                      {/* Input parameters */}
                      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-3">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] block mb-1.5">
                          Input Parameters
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(ex.inputValues).map(([k, v]) => (
                            <span
                              key={k}
                              className="text-xs font-mono bg-[rgba(12,18,46,0.9)] border border-[var(--border)] px-2.5 py-1 rounded text-[var(--text-soft)]"
                            >
                              <span className="text-[var(--muted)]">{k}:</span> <strong className="text-white">{v}</strong>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Step-by-Step Calculation */}
                      <div className="text-xs font-mono text-[var(--accent)] bg-[rgba(34,211,238,0.08)] border border-[var(--border)] rounded-lg p-3">
                        <span className="text-[10px] text-[var(--accent)] uppercase tracking-wider block mb-1 font-sans font-semibold">
                          Step-by-Step Calculation:
                        </span>
                        <code>{ex.calculation}</code>
                      </div>

                      {/* Practical Result & Takeaway */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="bg-[rgba(139,92,246,0.08)] border border-[rgba(139,92,246,0.3)] rounded-lg p-3">
                          <span className="text-[10px] uppercase font-bold text-[var(--primary-light)] tracking-wider block mb-0.5">
                            In-Game Result
                          </span>
                          <span className="text-xs text-[var(--text)] font-semibold">
                            {ex.result}
                          </span>
                        </div>

                        <div className="bg-[rgba(139,92,246,0.08)] border border-[rgba(139,92,246,0.3)] rounded-lg p-3">
                          <span className="text-[10px] uppercase font-bold text-[var(--primary-light)] tracking-wider block mb-0.5">
                            Pro Strategy
                          </span>
                          <span className="text-xs text-[var(--text-soft)]">
                            {ex.takeaway}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Placement 3: Tool Mid-Content Banner Ad */}
            <AdLayout.ToolMidContent />

            {/* In-Depth Engine Mechanics & Technical Guide */}
            {deepDive && (
              <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
                  <Cpu className="w-5 h-5 text-[var(--primary-light)]" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    {deepDive.title}
                  </h2>
                </div>

                <div className="bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] rounded-xl p-4 text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed font-medium">
                  {deepDive.summary}
                </div>

                <div className="space-y-3.5 text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed">
                  {deepDive.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
                    Technical Architecture Highlights
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5">
                    {deepDive.keyPoints.map((pt, idx) => (
                      <div
                        key={idx}
                        className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-3 flex items-start gap-2.5 text-xs text-[var(--text-soft)]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[var(--primary-light)] mt-0.5 flex-shrink-0" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Pro Gaming Tips */}
            {tool.proTips && tool.proTips.length > 0 && (
              <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
                  <Lightbulb className="w-5 h-5 text-[var(--primary-light)]" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Pro Tips & Optimization Strategies
                  </h2>
                </div>

                <ul className="space-y-2.5">
                  {tool.proTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
                      <span className="text-[var(--primary-light)] mt-0.5 font-bold">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}


            {/* Enhanced Frequently Asked Questions Accordion */}
            {enhancedFaqs && enhancedFaqs.length > 0 && (
              <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-[var(--accent)]" />
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      Frequently Asked Questions ({enhancedFaqs.length})
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--accent)] bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.2)] px-2 py-0.5 rounded">
                    Updated
                  </span>
                </div>

                <div className="space-y-3">
                  {enhancedFaqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
                      >
                        <button
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-semibold text-[var(--text)] hover:text-white"
                        >
                          <span>{faq.question}</span>
                          {isOpen ? <ChevronUp className="w-4 h-4 text-[var(--accent)]" /> : <ChevronDown className="w-4 h-4 text-[var(--muted)]" />}
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)]">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Dedicated Game / Creator Hub & Ecosystem Linking Module */}
            {(game || tool.gameId === 'creator-tools' || tool.gameId === 'pc-tools' || tool.gameId === 'device-testers') && (
              <section className="bg-gradient-to-r from-[var(--surface)] to-[var(--bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--accent)] block mb-1">
                      {game
                        ? 'Official Game Knowledge Hub'
                        : tool.gameId === 'pc-tools'
                        ? 'Official PC Gaming Hub'
                        : tool.gameId === 'device-testers'
                        ? 'Official Hardware Diagnostic Hub'
                        : 'Official Creator Hub'}
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                      <Compass className="w-5 h-5 text-[var(--accent)]" />
                      More {hubDisplayName} {game ? 'Calculators & Tools' : ''}
                    </h2>
                    <p className="text-xs text-[var(--muted)] mt-1 max-w-xl">
                      Access the full suite of {hubDisplayName} utilities, builders, conversion charts, and makers in our dedicated hub.
                    </p>
                  </div>

                  <a
                    href={gamePath}
                    onClick={(e) => handleSpaNav(e, gamePath)}
                    className="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-lg self-start sm:self-auto flex-shrink-0 no-underline"
                  >
                    <span>Visit {hubDisplayName} Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Sibling tools quick links */}
                {gameTools.length > 0 && (
                  <div className="pt-3 border-t border-[var(--border)]">
                    <span className="text-[11px] text-[var(--muted)] block mb-2 font-medium">
                      Popular {hubDisplayName} utilities:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {gameTools.map(t => {
                        const tGame = getGameById(t.gameId);
                        const tGameName =
                          t.gameId === 'pc-tools'
                            ? 'PC Tools'
                            : t.gameId === 'device-testers'
                            ? 'Device Testers'
                            : t.gameId === 'creator-tools'
                            ? 'Creator Tools'
                            : tGame?.name || hubDisplayName;
                        const hasGameInName =
                          t.name.toLowerCase().includes(tGameName.toLowerCase()) ||
                          (tGame?.shortName ? t.name.toLowerCase().includes(tGame.shortName.toLowerCase()) : false);
                        return (
                          <a
                            key={t.id}
                            href={`/tools/${t.slug}`}
                            onClick={(e) => handleSpaNav(e, `/tools/${t.slug}`)}
                            className="px-2.5 py-1 text-xs rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[rgba(139,92,246,0.5)] text-[var(--text-soft)] hover:text-white transition-all flex items-center gap-1.5 no-underline"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary-light)]" />
                            <span>{hasGameInName ? t.name : `${t.name} (${tGameName})`}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Desktop Sidebar Column (5 cols on md, 4 cols on lg/xl) */}
        {/* Sits alongside on desktop/laptop/tablet, stays firmly stuck as user scrolls */}
        <aside
          className="order-4 md:order-4 md:col-span-5 lg:col-span-4 self-start sticky top-[72px] z-20 space-y-6 sticky-sidebar-fit w-full"
          style={{ position: 'sticky', top: '72px', alignSelf: 'flex-start' }}
        >
            {/* Slot 1: tool-sidebar-1 ABOVE the first sidebar text block */}
            <AdLayout.ToolSidebar1 />

            {/* Tool Overview (First sidebar text block) */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)] mb-3">
                <h2 className="text-xs font-bold text-[var(--text)] uppercase tracking-wider [font-family:var(--font-display)]">
                  Tool Overview
                </h2>
                <button
                  onClick={handleShare}
                  aria-label="Share this tool"
                  className="text-[11px] font-medium text-[var(--text-soft)] hover:text-[var(--text)] px-2.5 py-1 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] flex items-center gap-1 transition-colors"
                  title="Share this tool"
                >
                  {copiedLink ? <Check className="w-3 h-3 text-[var(--accent)]" /> : <Share2 className="w-3 h-3" />}
                  <span>{copiedLink ? 'Copied' : 'Share'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-[var(--bg)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
                  <span className="text-[10px] text-[var(--muted)] block">{game ? 'Game' : 'Hub'}</span>
                  <a
                    href={gamePath}
                    onClick={(e) => handleSpaNav(e, gamePath)}
                    className="font-semibold text-[var(--primary-light)] hover:text-[var(--accent)] hover:underline truncate block max-w-full text-left transition-colors no-underline"
                  >
                    {game ? `${game.name} Hub` : hubDisplayName}
                  </a>
                </div>

                <div className="bg-[var(--bg)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
                  <span className="text-[10px] text-[var(--muted)] block">Platform</span>
                  <span className="font-mono text-[var(--text)] truncate block text-left">
                    {tool.badge || 'Universal'}
                  </span>
                </div>
              </div>
            </div>

            {/* Slot 2: tool-sidebar-2 BETWEEN sidebar text blocks (or below first block) */}
            <AdLayout.ToolSidebar2 />
          </aside>
        </div>

        {/* Related Tools */}
        {(relatedTools.length > 0 || gameCodesEntry || gameQaHub) && (
          <section className="space-y-5 pt-6 border-t border-[var(--border)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary-light)] mb-1">
                  KEEP GOING
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-[var(--text)] tracking-tight">
                  {hubDisplayName === 'Creator Tools' ? 'Related Creator Tools' : `Related ${hubDisplayName} Tools`}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={gamePath}
                  onClick={(e) => handleSpaNav(e, gamePath)}
                  className="px-3.5 py-2 rounded-xl bg-violet-500/10 border border-violet-500/30 hover:border-violet-400 text-xs font-semibold text-[var(--primary-light)] transition-all inline-flex items-center gap-1.5 no-underline"
                >
                  <span>All {hubDisplayName} Tools</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                {gameCodesEntry && (
                  <a
                    href={`/codes/${gameCodesEntry.slug}`}
                    onClick={(e) => handleSpaNav(e, `/codes/${gameCodesEntry.slug}`)}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-400 text-xs font-semibold text-amber-300 transition-all inline-flex items-center gap-1.5 no-underline"
                  >
                    <span>{gameCodesEntry.gameName} Codes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {gameQaHub && (
                  <a
                    href={`/qa/${gameQaHub.slug}`}
                    onClick={(e) => handleSpaNav(e, `/qa/${gameQaHub.slug}`)}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:border-cyan-400 text-xs font-semibold text-cyan-300 transition-all inline-flex items-center gap-1.5 no-underline"
                  >
                    <span>{gameQaHub.name} Q&amp;A Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
            {relatedTools.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedTools.map((relTool) => (
                  <ToolCard
                    key={relTool.id}
                    tool={relTool}
                    onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Placement 4: Tool Above Footer Banner Ad */}
        <AdLayout.ToolAboveFooter />

        {/* Mobile Sticky Bottom Ad (Only visible on mobile widths where sidebar is hidden) */}
        <AdLayout.ToolMobileSticky />
      </div>
    </>
  );
}
