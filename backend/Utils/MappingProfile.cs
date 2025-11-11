using AutoMapper;
using Backend.Dtos.Tracking;
using Backend.Dtos.User;
using Backend.Entities;

namespace Backend.Utils;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<User, UserProfileDto>();
        CreateMap<MealLog, MealLogResponse>();
        CreateMap<WorkoutLog, WorkoutLogResponse>();
        CreateMap<SleepLog, SleepLogResponse>()
            .ForMember(dest => dest.TotalHours, opt => opt.MapFrom(src => src.TotalHours));
    }
}

