import { Job, User } from "@shared/schema";
import { storage } from "./storage";

interface JobMatch {
  job: Job;
  score: number;
  reasons: string[];
}

interface MatchingCriteria {
  skillsWeight: number;
  locationWeight: number;
  categoryWeight: number;
  salaryWeight: number;
  typeWeight: number;
}

const defaultCriteria: MatchingCriteria = {
  skillsWeight: 0.4,
  locationWeight: 0.25,
  categoryWeight: 0.15,
  salaryWeight: 0.1,
  typeWeight: 0.1,
};

export class JobMatchingEngine {
  private criteria: MatchingCriteria;

  constructor(criteria: MatchingCriteria = defaultCriteria) {
    this.criteria = criteria;
  }

  async findMatchingJobs(userId: number, limit: number = 10): Promise<JobMatch[]> {
    const user = await storage.getUser(userId);
    if (!user || user.role !== "job_seeker") {
      return [];
    }

    const allJobs = await storage.getJobs();
    const activeJobs = allJobs.filter(job => job.isActive);

    const matches: JobMatch[] = [];

    for (const job of activeJobs) {
      const score = this.calculateMatchScore(user, job);
      const reasons = this.getMatchReasons(user, job, score);
      
      if (score > 0.3) { // Only include jobs with reasonable match score
        matches.push({ job, score, reasons });
      }
    }

    // Sort by score descending and return top matches
    return matches
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private calculateMatchScore(user: User, job: Job): number {
    let totalScore = 0;

    // Skills matching
    const skillsScore = this.calculateSkillsMatch(user.skills || [], job.skills || []);
    totalScore += skillsScore * this.criteria.skillsWeight;

    // Location matching
    const locationScore = this.calculateLocationMatch(user.location, job.location);
    totalScore += locationScore * this.criteria.locationWeight;

    // Category matching (if user has preferred categories in bio/skills)
    const categoryScore = this.calculateCategoryMatch(user, job);
    totalScore += categoryScore * this.criteria.categoryWeight;

    // Salary matching (assume user wants jobs with reasonable salary)
    const salaryScore = this.calculateSalaryMatch(job.averageSalary);
    totalScore += salaryScore * this.criteria.salaryWeight;

    // Job type matching (full-time preferred over part-time generally)
    const typeScore = this.calculateTypeMatch(job.type);
    totalScore += typeScore * this.criteria.typeWeight;

    return Math.min(totalScore, 1.0); // Cap at 1.0
  }

  private calculateSkillsMatch(userSkills: string[], jobSkills: string[]): number {
    if (!userSkills.length || !jobSkills.length) return 0.1;

    const userSkillsLower = userSkills.map(s => s.toLowerCase().trim());
    const jobSkillsLower = jobSkills.map(s => s.toLowerCase().trim());

    let matchedSkills = 0;
    let partialMatches = 0;

    for (const jobSkill of jobSkillsLower) {
      // Exact match
      if (userSkillsLower.includes(jobSkill)) {
        matchedSkills++;
      } else {
        // Partial match (e.g., "React" matches "ReactJS")
        const hasPartialMatch = userSkillsLower.some(userSkill => 
          userSkill.includes(jobSkill) || jobSkill.includes(userSkill)
        );
        if (hasPartialMatch) {
          partialMatches++;
        }
      }
    }

    // Calculate score: full weight for exact matches, half for partial
    const totalMatches = matchedSkills + (partialMatches * 0.5);
    return Math.min(totalMatches / jobSkills.length, 1.0);
  }

  private calculateLocationMatch(userLocation: string | null, jobLocation: string): number {
    if (!userLocation) return 0.5; // Neutral if no location preference

    const userLoc = userLocation.toLowerCase().trim();
    const jobLoc = jobLocation.toLowerCase().trim();

    // Exact match
    if (userLoc === jobLoc) return 1.0;

    // City match (e.g., "Casablanca" matches "Casablanca, Morocco")
    if (userLoc.includes(jobLoc) || jobLoc.includes(userLoc)) return 0.8;

    // Same country/region
    const userParts = userLoc.split(',').map(p => p.trim());
    const jobParts = jobLoc.split(',').map(p => p.trim());
    
    const hasCommonPart = userParts.some(part => 
      jobParts.some(jobPart => jobPart.includes(part) || part.includes(jobPart))
    );
    
    if (hasCommonPart) return 0.6;

    return 0.2; // Different location but still some base score
  }

  private calculateCategoryMatch(user: User, job: Job): number {
    if (!user.bio && (!user.skills || !user.skills.length)) return 0.5;

    const userText = `${user.bio || ''} ${(user.skills || []).join(' ')}`.toLowerCase();
    const jobCategory = job.category.toLowerCase();

    // Direct category mention
    if (userText.includes(jobCategory)) return 1.0;

    // Related terms matching
    const categoryKeywords = this.getCategoryKeywords(jobCategory);
    const matchedKeywords = categoryKeywords.filter(keyword => 
      userText.includes(keyword.toLowerCase())
    );

    return Math.min(matchedKeywords.length / categoryKeywords.length, 1.0);
  }

  private getCategoryKeywords(category: string): string[] {
    const keywordMap: { [key: string]: string[] } = {
      'technology': ['tech', 'software', 'development', 'programming', 'coding', 'web', 'mobile', 'app'],
      'marketing': ['marketing', 'digital', 'social media', 'advertising', 'campaign', 'brand'],
      'finance': ['finance', 'accounting', 'banking', 'investment', 'financial', 'money'],
      'healthcare': ['health', 'medical', 'hospital', 'patient', 'care', 'nursing'],
      'education': ['education', 'teaching', 'school', 'university', 'training', 'learning'],
      'sales': ['sales', 'selling', 'customer', 'client', 'business development'],
      'design': ['design', 'creative', 'graphic', 'ui', 'ux', 'visual', 'art'],
      'engineering': ['engineering', 'engineer', 'technical', 'mechanical', 'electrical'],
    };

    return keywordMap[category.toLowerCase()] || [category];
  }

  private calculateSalaryMatch(salary: number | null): number {
    if (!salary) return 0.5;

    // Assume higher salaries are generally more attractive
    // Normalize based on reasonable salary ranges for Morocco (in MAD)
    const minSalary = 3000;
    const maxSalary = 25000;
    
    if (salary >= maxSalary) return 1.0;
    if (salary <= minSalary) return 0.3;
    
    return 0.3 + (0.7 * (salary - minSalary) / (maxSalary - minSalary));
  }

  private calculateTypeMatch(jobType: string): number {
    // Simple preference: full-time > part-time > contract > internship
    const typeScores: { [key: string]: number } = {
      'full-time': 1.0,
      'part-time': 0.7,
      'contract': 0.6,
      'internship': 0.5,
      'freelance': 0.6,
    };

    return typeScores[jobType.toLowerCase()] || 0.5;
  }

  private getMatchReasons(user: User, job: Job, score: number): string[] {
    const reasons: string[] = [];

    // Skills reasons
    const userSkills = user.skills || [];
    const jobSkills = job.skills || [];
    const matchedSkills = userSkills.filter(userSkill =>
      jobSkills.some(jobSkill => 
        userSkill.toLowerCase().includes(jobSkill.toLowerCase()) ||
        jobSkill.toLowerCase().includes(userSkill.toLowerCase())
      )
    );

    if (matchedSkills.length > 0) {
      reasons.push(`${matchedSkills.length} matching skill${matchedSkills.length > 1 ? 's' : ''}: ${matchedSkills.slice(0, 3).join(', ')}`);
    }

    // Location reason
    if (user.location && job.location.toLowerCase().includes(user.location.toLowerCase())) {
      reasons.push(`Located in your preferred area: ${job.location}`);
    }

    // Salary reason
    if (job.averageSalary && job.averageSalary >= 8000) {
      reasons.push(`Competitive salary: ${job.averageSalary.toLocaleString()} MAD`);
    }

    // Job type reason
    if (job.type === 'full-time') {
      reasons.push('Full-time position');
    }

    // Work arrangement reason
    if (job.workArrangement === 'remote' || job.workArrangement === 'hybrid') {
      reasons.push(`${job.workArrangement.charAt(0).toUpperCase() + job.workArrangement.slice(1)} work available`);
    }

    // If no specific reasons but good score
    if (reasons.length === 0 && score > 0.6) {
      reasons.push('Good overall match for your profile');
    }

    return reasons.slice(0, 3); // Limit to top 3 reasons
  }
}

export const jobMatchingEngine = new JobMatchingEngine();