import express from 'express';
import {
  addEmergencyContact,
  getEmergencyContacts,
  updateEmergencyContact,
  deleteEmergencyContact,
  triggerSosAlert,
  shareLiveLocation,
  resolveAlert,
  getMyAlerts,
  getTravelAdvisory
} from '../controllers/safetyController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Using minimal protection for SOS/LiveLocation so speed is paramount
router.route('/sos')
  .post(protect, triggerSosAlert);

router.route('/location-share')
  .post(protect, shareLiveLocation);

router.route('/alerts')
  .get(protect, getMyAlerts);

router.route('/alerts/:id/resolve')
  .patch(protect, resolveAlert);

router.route('/emergency-contacts')
  .post(protect, addEmergencyContact)
  .get(protect, getEmergencyContacts);

router.route('/emergency-contacts/:id')
  .put(protect, updateEmergencyContact)
  .delete(protect, deleteEmergencyContact);

router.route('/travel-advisory/:country')
  .get(getTravelAdvisory);

export default router;
