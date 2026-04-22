import Group from '../models/Group.js';
import Challenge from '../models/Challenge.js';
import AppError from '../utils/AppError.js';

// --- GROUP CONTROLLERS ---

export const getGroups = async (req, res, next) => {
  try {
    const groups = await Group.find().populate('creator', 'name avatar').limit(20);
    res.status(200).json({ success: true, data: groups });
  } catch (error) {
    next(error);
  }
};

export const createGroup = async (req, res, next) => {
  try {
    req.body.creator = req.user.id;
    req.body.members = [req.user.id];
    const group = await Group.create(req.body);
    res.status(201).json({ success: true, data: group });
  } catch (error) {
    next(error);
  }
};

export const joinGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found', 404));

    if (group.members.includes(req.user.id)) {
      return next(new AppError('Already a member', 400));
    }

    group.members.push(req.user.id);
    await group.save();

    res.status(200).json({ success: true, data: group });
  } catch (error) {
    next(error);
  }
};

// --- CHALLENGE CONTROLLERS ---

export const getChallenges = async (req, res, next) => {
  try {
    const challenges = await Challenge.find().sort('-createdAt');
    res.status(200).json({ success: true, data: challenges });
  } catch (error) {
    next(error);
  }
};

export const joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) return next(new AppError('Challenge not found', 404));

    const isParticipating = challenge.participants.some(p => p.user.toString() === req.user.id);
    if (isParticipating) return next(new AppError('Already joined challenge', 400));

    challenge.participants.push({ user: req.user.id });
    await challenge.save();

    res.status(200).json({ success: true, data: challenge });
  } catch (error) {
    next(error);
  }
};

export const submitChallengeProof = async (req, res, next) => {
  try {
    const { proofUrl } = req.body;
    const challenge = await Challenge.findById(req.params.id);
    
    if (!challenge) return next(new AppError('Challenge not found', 404));

    const participantIdx = challenge.participants.findIndex(p => p.user.toString() === req.user.id);
    if (participantIdx === -1) return next(new AppError('Must join challenge first', 400));

    challenge.participants[participantIdx].proofUrl = proofUrl;
    challenge.participants[participantIdx].status = 'submitted';
    await challenge.save();

    res.status(200).json({ success: true, data: challenge });
  } catch (error) {
    next(error);
  }
};
