from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class Print(Base):
    __tablename__ = "prints"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    description = Column(Text)
    price = Column(Float, nullable=False)
    model_id = Column(Integer, ForeignKey("models.id"), nullable=False)
    uploader_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    sliced_file_path = Column(String)  # Path to sliced file
    image_paths = Column(Text)  # JSON array of image paths
    quantity_available = Column(Integer, default=1)
    is_available = Column(Boolean, default=True)
    material = Column(String)  # PLA, ABS, PETG, etc.
    color = Column(String)
    print_time = Column(Integer)  # Time in minutes
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    model = relationship("Model", back_populates="prints")
    uploader = relationship("User", back_populates="prints")
    orders = relationship("Order", back_populates="print", cascade="all, delete-orphan")
