import type { ModuleName, ModuleConfig } from '../../features/plans/types/plan';

/**
 * Deep merges module configurations with proper type safety
 * @param initialModules The initial/default module configurations
 * @param existingModules The existing modules to merge (may be partial)
 * @returns A fully merged modules configuration
 */
export function mergeModules(
  initialModules: Record<ModuleName, ModuleConfig>,
  existingModules?: Partial<Record<ModuleName, Partial<ModuleConfig>>>
): Record<ModuleName, ModuleConfig> {
  if (!existingModules) {
    return initialModules;
  }

  return Object.keys(initialModules).reduce(
    (merged, moduleName) => {
      const module = moduleName as ModuleName;
      const initial = initialModules[module];
      const existing = existingModules[module] || {};

      return {
        ...merged,
        [module]: {
          limits: {
            ...initial.limits,
            ...(existing.limits || {}),
          },
          ...(initial.features || existing.features
            ? {
                features: {
                  ...(initial.features || {}),
                  ...(existing.features || {}),
                },
              }
            : {}),
        },
      };
    },
    {} as Record<ModuleName, ModuleConfig>
  );
}
