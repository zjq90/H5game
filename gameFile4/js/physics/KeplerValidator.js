class KeplerValidator {
    constructor(physicsEngine) {
        this.physicsEngine = physicsEngine;
        this.history = [];
        this.maxHistory = 100;
        this.tolerance = 0.1;
    }

    validateKeplerLaws(planet, centralBody) {
        if (!planet || !centralBody) {
            return {
                isValid: false,
                message: '需要两个天体进行验证',
                laws: {}
            };
        }

        const elements = this.physicsEngine.calculateOrbitalElements(planet, centralBody);
        
        if (!elements || elements.semiMajorAxis === null) {
            return {
                isValid: false,
                message: '无法计算轨道参数',
                laws: {}
            };
        }

        const law1 = this.validateFirstLaw(elements);
        const law2 = this.validateSecondLaw(planet, centralBody);
        const law3 = this.validateThirdLaw(planet, centralBody, elements);

        const overallValid = law1.valid && law2.valid && law3.valid;
        
        this.history.push({
            timestamp: Date.now(),
            elements,
            laws: { law1, law2, law3 }
        });

        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }

        return {
            isValid: overallValid,
            message: overallValid ? '轨道符合开普勒定律' : '轨道可能不稳定',
            laws: { law1, law2, law3 },
            elements
        };
    }

    validateFirstLaw(elements) {
        const eccentricity = elements.eccentricity;
        const isOrbit = elements.isOrbit;

        let status = '';
        let valid = false;
        let details = {};

        if (isOrbit && eccentricity !== null) {
            if (eccentricity < this.tolerance) {
                status = '圆形轨道';
                valid = true;
            } else if (eccentricity < 1) {
                status = '椭圆轨道';
                valid = true;
            } else {
                status = '非束缚轨道';
                valid = false;
            }
        } else if (!isOrbit) {
            status = '逃逸轨道';
            valid = false;
        } else {
            status = '计算中...';
            valid = false;
        }

        details = {
            eccentricity,
            semiMajorAxis: elements.semiMajorAxis,
            isOrbit
        };

        return {
            valid,
            status,
            description: '开普勒第一定律：行星沿椭圆轨道运动，恒星位于焦点上',
            details
        };
    }

    validateSecondLaw(planet, centralBody) {
        const currentAngularMomentum = this.physicsEngine.calculateAngularMomentum(planet, centralBody);
        
        const recentHistory = this.history.slice(-10);
        let valid = true;
        let status = '正在观测...';
        
        if (recentHistory.length >= 5) {
            const initialValue = Math.abs(recentHistory[0].elements.angularMomentum);
            const currentValue = Math.abs(currentAngularMomentum);
            
            if (initialValue > 0) {
                const ratio = currentValue / initialValue;
                const deviation = Math.abs(1 - ratio);
                
                if (deviation > this.tolerance) {
                    valid = false;
                    status = `角动量变化: ${(deviation * 100).toFixed(1)}%`;
                } else {
                    status = '角动量守恒';
                }
            }
        }

        return {
            valid,
            status,
            description: '开普勒第二定律：行星与恒星的连线在相等时间内扫过相等面积',
            details: {
                currentAngularMomentum,
                absoluteValue: Math.abs(currentAngularMomentum)
            }
        };
    }

    validateThirdLaw(planet, centralBody, elements) {
        let valid = false;
        let status = '需要更多观测...';
        let details = {};

        if (elements.semiMajorAxis && elements.isOrbit) {
            const calculatedPeriod = this.physicsEngine.calculateOrbitalPeriod(
                centralBody.mass,
                elements.semiMajorAxis
            );

            const T2_a3 = (calculatedPeriod * calculatedPeriod) / 
                          Math.pow(Math.abs(elements.semiMajorAxis), 3);

            const expectedRatio = (4 * Math.PI * Math.PI) / 
                                  (this.physicsEngine.G * centralBody.mass);

            const deviation = Math.abs(1 - T2_a3 / expectedRatio);
            
            valid = deviation < this.tolerance * 10;
            status = valid ? 'T²/a³ 比率稳定' : '比率偏离理论值';

            details = {
                calculatedPeriod,
                T2_a3,
                expectedRatio,
                deviation
            };
        }

        return {
            valid,
            status,
            description: '开普勒第三定律：行星公转周期的平方与轨道半长轴的立方成正比',
            details
        };
    }

    getValidationSummary(planet, centralBody) {
        const result = this.validateKeplerLaws(planet, centralBody);
        
        if (!result.isValid) {
            return result.message;
        }

        const lawStatuses = [];
        Object.entries(result.laws).forEach(([key, law]) => {
            const num = key.charAt(4);
            if (law) {
                lawStatuses.push(`定律${num}: ${law.status}`);
            }
        });

        return lawStatuses.join(' | ');
    }

    clearHistory() {
        this.history = [];
    }

    getOrbitStability(planet, centralBody) {
        if (this.history.length < 10) {
            return {
                stable: false,
                confidence: 0,
                message: '需要更多数据来评估稳定性'
            };
        }

        const recentHistory = this.history.slice(-20);
        
        const eccentricities = recentHistory.map(h => 
            h.elements.eccentricity !== null ? h.elements.eccentricity : 0
        );
        
        const avgEccentricity = eccentricities.reduce((a, b) => a + b, 0) / eccentricities.length;
        const variance = eccentricities.reduce((sum, e) => sum + Math.pow(e - avgEccentricity, 2), 0) / eccentricities.length;
        const stdDev = Math.sqrt(variance);

        const isOrbit = recentHistory.every(h => h.elements.isOrbit);
        const hasStableEccentricity = stdDev < 0.05;
        const isBound = avgEccentricity < 0.95;

        const stable = isOrbit && hasStableEccentricity && isBound;
        let confidence = 0;

        if (isOrbit) confidence += 40;
        if (hasStableEccentricity) confidence += 30;
        if (isBound) confidence += 30;

        let message = '';
        if (stable) {
            message = `✓ 轨道稳定 (ecc: ${avgEccentricity.toFixed(3)})`;
        } else if (!isOrbit) {
            message = '⚠ 非束缚轨道';
        } else if (!hasStableEccentricity) {
            message = '⚠ 离心率正在变化';
        } else {
            message = '⚠ 可能不稳定';
        }

        return {
            stable,
            confidence,
            message,
            avgEccentricity,
            stdDev
        };
    }
}