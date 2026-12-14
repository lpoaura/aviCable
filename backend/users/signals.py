import logging

from django.conf import settings
from django.contrib.auth.models import Group
from django.core.mail import send_mail
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.template.loader import render_to_string

from .models import User

logger = logging.getLogger(__name__)

EMAIL_SUBJECT_PREFIX = "[aviCable] "


def send_templated_email(
    subject_template, message_template, context, recipient_list
):
    subject = (
        EMAIL_SUBJECT_PREFIX
        + render_to_string(subject_template, context).strip()
    )
    message = render_to_string(message_template, context)
    send_mail(subject, message, settings.EMAIL_HOST_USER, recipient_list)


@receiver(post_save, sender=User)
def send_email_verification(sender, instance: User, created, **kwargs):
    if created and not instance.email_verified:
        send_templated_email(
            "email/confirm_email_subject.txt",
            "email/confirm_email.txt",
            {
                "name": instance.full_name,
                "site_url": settings.SITE_URL,
                "url": settings.CHECK_EMAIL_URL.format(
                    token=instance.registration_token
                ),
            },
            [instance.email],
        )


@receiver(post_save, sender=User)
def send_welcome_email(sender, instance, created, **kwargs):
    if not created and instance.email_verified and instance.is_active:
        send_templated_email(
            "email/welcome_subject.txt",
            "email/welcome.txt",
            {
                "name": instance.full_name,
                "site_url": settings.SITE_URL,
            },
            [instance.email],
        )


@receiver(post_save, sender=User)
def send_activation_email_to_admin(sender, instance, created, **kwargs):
    if not created and instance.email_verified and not instance.is_active:
        recipients = [
            user
            for user in User.objects.filter(is_staff=True)
            .filter(is_active=True)
            .filter(areas__in=instance.areas.all())
        ]
        if not recipients:
            recipients = [
                user for user in User.objects.filter(is_superuser=True)
            ]

        send_templated_email(
            "email/subscription_subject.txt",
            "email/subscription.txt",
            {
                "name": instance.full_name,
                "site_url": settings.SITE_URL,
                "url": settings.ACTIVATE_ACCOUNT_URL.format(
                    token=instance.registration_token
                ),
            },
            [user.email for user in recipients],
        )


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        try:
            instance.groups.add(Group.objects.get(name="data-read-only"))
        except Group.DoesNotExist as _e:
            logger.error(_e)
